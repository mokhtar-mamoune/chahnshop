import { cookies } from "next/headers";
import { cache } from "react";
import crypto from "crypto";
import { prisma } from "./db";
import type { User } from "@prisma/client";

const SESSION_COOKIE = "chahnshop_session";
const CART_COOKIE = "chahnshop_cart";
const SESSION_DAYS = 30;

function sign(value: string): string {
  const secret = process.env.SESSION_SECRET ?? "dev-secret-change-me";
  return crypto.createHmac("sha256", secret).update(value).digest("hex");
}

export const getSessionUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: true },
  });
  if (!session || session.expiresAt < new Date()) return null;
  return session.user;
});

export async function requireAdmin(): Promise<User> {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") throw new Error("Unauthorized");
  return user;
}

export async function createSession(userId: string): Promise<void> {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000);
  await prisma.session.create({ data: { token, userId, expiresAt } });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    path: "/",
  });
}

export async function destroySession(): Promise<void> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token) await prisma.session.deleteMany({ where: { token } });
  (await cookies()).delete(SESSION_COOKIE);
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[\s\-.()]/g, "");
}

export async function requestOtp(phone: string, channel: "whatsapp" | "sms" = "whatsapp") {
  const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
  const expiresAt = new Date(Date.now() + 10 * 60_000);
  await prisma.otpCode.create({ data: { phone, code, channel, expiresAt } });

  // Envoi réel : à brancher sur un provider WhatsApp Business / SMS.
  // En mode dev (OTP_DEV_MODE=true), le code est retourné pour affichage.
  console.log(`[OTP] ${channel} → ${phone} : ${code}`);
  if (process.env.OTP_DEV_MODE === "true") {
    return { devCode: code };
  }
  // TODO: appeler l'API WhatsApp/SMS ici
  return {};
}

export async function verifyOtp(phone: string, code: string): Promise<boolean> {
  const otp = await prisma.otpCode.findFirst({
    where: { phone, code, used: false, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!otp) return false;
  await prisma.otpCode.update({ where: { id: otp.id }, data: { used: true } });
  return true;
}

export async function getOrCreateCartToken(): Promise<string> {
  const existing = (await cookies()).get(CART_COOKIE)?.value;
  if (existing) return existing;
  // Le cookie est normalement posé par le middleware ; ce set ne fonctionne
  // que dans les Server Actions / Route Handlers.
  const token = crypto.randomBytes(24).toString("hex");
  try {
    (await cookies()).set(CART_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });
  } catch {
    // ignoré pendant le rendu (le middleware s'en charge)
  }
  return token;
}

const cartInclude = {
  items: {
    include: {
      product: { include: { tiers: true, category: true } },
    },
  },
} as const;

export const getCart = cache(async () => {
  const user = await getSessionUser();
  const token = (await cookies()).get(CART_COOKIE)?.value;
  // Pas de cookie panier (cas limite hors middleware) : panier vide en mémoire
  if (!token) {
    return { id: "", token: "", userId: user?.id ?? null, items: [], createdAt: new Date(), updatedAt: new Date() };
  }
  let cart = await prisma.cart.upsert({
    where: { token },
    update: {},
    create: { token, userId: user?.id },
    include: cartInclude,
  });
  return cart;
});

export function genOrderNumber(): string {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `CS-${ymd}-${crypto.randomInt(1000, 9999)}`;
}

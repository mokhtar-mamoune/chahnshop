"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import {
  getCart,
  getSessionUser,
  getOrCreateCartToken,
  normalizePhone,
  requestOtp,
  verifyOtp,
  createSession,
  destroySession,
  genOrderNumber,
  requireAdmin,
} from "@/lib/auth";
import { cnyToMru, unitPriceForQty } from "@/lib/money";
import { hashPassword, verifyPassword } from "@/lib/password";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

// ---------- Lang ----------
export async function setLang(lang: "fr" | "ar") {
  (await cookies()).set("lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  revalidatePath("/", "layout");
}

export async function getLangCookie(): Promise<"fr" | "ar"> {
  return ((await cookies()).get("lang")?.value as "fr" | "ar") ?? "fr";
}

// ---------- Panier ----------
export async function addToCart(productId: string, qty: number) {
  const token = await getOrCreateCartToken();
  const user = await getSessionUser();
  const product = await prisma.product.findUniqueOrThrow({ where: { id: productId } });
  const finalQty = Math.max(product.moq, Math.floor(qty) || product.moq);

  await prisma.cart.upsert({
    where: { token },
    update: {},
    create: { token, userId: user?.id },
  });

  const cart = await prisma.cart.findUniqueOrThrow({ where: { token } });
  const existing = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  });
  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { qty: existing.qty + finalQty },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId, qty: finalQty },
    });
  }
  revalidatePath("/panier");
  return { ok: true };
}

export async function updateCartItem(itemId: string, qty: number) {
  const cart = await getCart();
  const item = cart.items.find((i) => i.id === itemId);
  if (!item) return;
  const moq = item.product.moq;
  if (qty <= 0) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  } else {
    await prisma.cartItem.update({
      where: { id: itemId },
      data: { qty: Math.max(moq, Math.floor(qty)) },
    });
  }
  revalidatePath("/panier");
}

export async function removeCartItem(itemId: string) {
  await prisma.cartItem.deleteMany({ where: { id: itemId } });
  revalidatePath("/panier");
}

// ---------- Auth login / mot de passe ----------
export async function passwordAuth(mode: "login" | "register", login: string, password: string, name?: string) {
  const id = login.trim();
  if (!id || !password || password.length < 6) {
    return { ok: false as const, error: "invalid_credentials" };
  }

  // identifiant = téléphone ou email
  const isEmail = id.includes("@");
  const user = await prisma.user.findFirst({
    where: isEmail ? { email: id.toLowerCase() } : { phone: normalizePhone(id) },
  });

  if (mode === "register") {
    if (user) return { ok: false as const, error: "account_exists" };
    const passwordHash = hashPassword(password);
    const created = await prisma.user.create({
      data: {
        phone: isEmail ? `email:${id.toLowerCase()}` : normalizePhone(id),
        email: isEmail ? id.toLowerCase() : null,
        passwordHash,
        name: name?.trim() || null,
      },
    });
    await createSession(created.id);
    await attachCart(created.id);
    revalidatePath("/", "layout");
    return { ok: true as const, role: created.role };
  }

  // login
  if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
    return { ok: false as const, error: "invalid_credentials" };
  }
  await createSession(user.id);
  await attachCart(user.id);
  revalidatePath("/", "layout");
  return { ok: true as const, role: user.role };
}

async function attachCart(userId: string) {
  const token = (await cookies()).get("chahnshop_cart")?.value;
  if (token) {
    await prisma.cart.updateMany({ where: { token }, data: { userId } });
  }
}

// ---------- Auth OTP (conservé, non utilisé par l'UI actuelle) ----------
export async function sendOtp(phoneRaw: string, channel: "whatsapp" | "sms" = "whatsapp") {
  const phone = normalizePhone(phoneRaw);
  if (!/^\+?[0-9]{8,15}$/.test(phone)) return { ok: false as const, error: "invalid_phone" };
  const res = await requestOtp(phone, channel);
  return { ok: true as const, ...(res.devCode ? { devCode: res.devCode } : {}) };
}

export async function loginWithOtp(phoneRaw: string, code: string) {
  const phone = normalizePhone(phoneRaw);
  const ok = await verifyOtp(phone, code.trim());
  if (!ok) return { ok: false as const, error: "invalid_code" };

  let user = await prisma.user.findUnique({ where: { phone } });
  if (!user) user = await prisma.user.create({ data: { phone } });

  await createSession(user.id);

  // rattacher le panier invité au compte
  const token = (await cookies()).get("chahnshop_cart")?.value;
  if (token) {
    await prisma.cart.updateMany({ where: { token }, data: { userId: user.id } });
  }
  revalidatePath("/", "layout");
  return { ok: true as const, role: user.role };
}

export async function logout() {
  await destroySession();
  redirect("/");
}

// ---------- Commande ----------
export async function createOrder(formData: FormData) {
  const cart = await getCart();
  if (cart.items.length === 0) return { error: "empty_cart" };

  const name = String(formData.get("name") ?? "").trim();
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const address = String(formData.get("address") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  const paymentMethod = String(formData.get("paymentMethod") ?? "BANKILY") as
    | "BANKILY" | "MASRVI" | "SEDAD" | "VIREMENT";

  if (!name || !phone || !address) return { error: "missing_fields" };

  const user = await getSessionUser();
  if (!user) return { error: "login_required" };

  // Calcul serveur des prix (CNY → MRU)
  const cnyRate = (await prisma.exchangeRate.findUnique({ where: { currency: "CNY" } }))?.rate ?? 36;

  const itemsData = [];
  let subtotalCny = 0;
  for (const item of cart.items) {
    const qty = Math.max(item.product.moq, item.qty);
    const unitCny = unitPriceForQty(item.product.tiers, item.product.basePriceCny, qty);
    subtotalCny += unitCny * qty;
    itemsData.push({
      productId: item.product.id,
      nameFr: item.product.nameFr,
      nameAr: item.product.nameAr,
      qty,
      unitPriceCny: unitCny,
      unitPriceMru: unitCny * cnyRate,
      lineTotalMru: unitCny * cnyRate * qty,
    });
  }

  const subtotalMru = itemsData.reduce((s, i) => s + i.lineTotalMru, 0);
  const shippingMru = subtotalMru >= 500000 ? 0 : 15000; // livraison gratuite au-delà d'un seuil
  const totalMru = subtotalMru + shippingMru;
  const depositPct = 30;
  const depositMru = Math.round(totalMru * depositPct / 100);

  const order = await prisma.order.create({
    data: {
      orderNumber: genOrderNumber(),
      userId: user?.id,
      customerName: name,
      phone,
      address,
      city,
      notes,
      currency: "MRU",
      subtotalMru,
      shippingMru,
      totalMru,
      depositPct,
      depositMru,
      balanceMru: totalMru - depositMru,
      status: "PENDING_PAYMENT",
      paymentStatus: "PENDING",
      paymentMethod,
      items: { create: itemsData },
    },
  });

  // vider le panier
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

  revalidatePath("/panier");
  redirect(`/commande/${order.orderNumber}`);
}

// ---------- Preuve de paiement ----------
export async function submitPaymentProof(orderNumber: string, formData: FormData) {
  const order = await prisma.order.findUnique({ where: { orderNumber } });
  if (!order) return { error: "not_found" };

  const file = formData.get("proof") as File | null;
  const senderPhone = normalizePhone(String(formData.get("senderPhone") ?? ""));
  const reference = String(formData.get("reference") ?? "").trim();

  let proofUrl: string | undefined;
  if (file && file.size > 0) {
    const buf = Buffer.from(await file.arrayBuffer());
    if (buf.length > 5 * 1024 * 1024) return { error: "file_too_large" };
    const ext = path.extname(file.name || ".jpg") || ".jpg";
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    const fname = `${order.orderNumber}-${Date.now()}${ext}`;
    await writeFile(path.join(dir, fname), buf);
    proofUrl = `/uploads/${fname}`;
  }

  await prisma.payment.create({
    data: {
      orderId: order.id,
      method: order.paymentMethod ?? "BANKILY",
      amountMru: order.depositMru,
      proofUrl,
      senderPhone,
      reference,
      status: "ACOMPTE_SENT",
    },
  });

  await prisma.order.update({
    where: { id: order.id },
    data: { status: "PAYMENT_REVIEW", paymentStatus: "ACOMPTE_SENT" },
  });

  revalidatePath(`/commande/${orderNumber}`);
  revalidatePath("/admin/commandes");
  return { ok: true };
}

// ---------- Sourcing ----------
export async function createSourcingRequest(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const productName = String(formData.get("productName") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const quantity = String(formData.get("quantity") ?? "").trim();
  const budget = parseFloat(String(formData.get("budget") ?? "")) || null;
  const deadline = String(formData.get("deadline") ?? "").trim();

  if (!name || !phone || !productName) return { error: "missing_fields" };

  const user = await getSessionUser();
  await prisma.sourcingRequest.create({
    data: {
      userId: user?.id,
      name, phone, productName, description, quantity,
      budgetMru: budget, deadline,
    },
  });
  revalidatePath("/sourcing");
  return { ok: true };
}

// ---------- Admin ----------
export async function adminUpdateRate(currency: "CNY" | "USD", rate: number) {
  await requireAdmin();
  if (!rate || rate <= 0) return { error: "invalid" };
  await prisma.exchangeRate.upsert({
    where: { currency },
    update: { rate },
    create: { currency, rate },
  });
  revalidatePath("/admin/taux");
  return { ok: true };
}

export async function adminValidatePayment(paymentId: string, approve: boolean, note?: string) {
  await requireAdmin();
  const payment = await prisma.payment.findUniqueOrThrow({
    where: { id: paymentId },
    include: { order: true },
  });

  await prisma.payment.update({
    where: { id: paymentId },
    data: {
      status: approve ? "ACOMPTE_VALIDATED" : "REJECTED",
      note,
      validatedAt: new Date(),
    },
  });

  const newStatus = approve ? "CONFIRMED" : "PENDING_PAYMENT";
  const payStatus = approve ? "ACOMPTE_VALIDATED" : "PENDING";
  await prisma.order.update({
    where: { id: payment.orderId },
    data: { status: newStatus, paymentStatus: payStatus },
  });

  revalidatePath("/admin/commandes");
  revalidatePath(`/commande/${payment.order.orderNumber}`);
  return { ok: true };
}

export async function adminUpdatePaymentStatus(orderId: string, status: string) {
  await requireAdmin();
  const valid = ["PENDING", "ACOMPTE_SENT", "ACOMPTE_VALIDATED", "PAID", "REJECTED"];
  if (!valid.includes(status)) return { error: "invalid" };
  await prisma.order.update({ where: { id: orderId }, data: { paymentStatus: status as never } });
  revalidatePath(`/admin/commandes/${orderId}`);
  return { ok: true };
}

export async function adminUpdateOrderStatus(orderId: string, status: string) {
  await requireAdmin();
  const valid = ["CONFIRMED", "SOURCING", "SHIPPED", "DELIVERED", "CANCELLED", "PAYMENT_REVIEW", "PENDING_PAYMENT"];
  if (!valid.includes(status)) return { error: "invalid" };
  const order = await prisma.order.findUniqueOrThrow({ where: { id: orderId } });
  await prisma.order.update({ where: { id: orderId }, data: { status: status as never } });
  // si soldé à la livraison
  if (status === "DELIVERED" && order.paymentStatus !== "PAID") {
    await prisma.order.update({ where: { id: orderId }, data: { paymentStatus: "PAID" } });
  }
  revalidatePath("/admin/commandes");
  revalidatePath(`/commande/${order.orderNumber}`);
  return { ok: true };
}

export async function adminQuoteSourcing(id: string, quoteMru: number, note: string, accept: boolean) {
  await requireAdmin();
  await prisma.sourcingRequest.update({
    where: { id },
    data: {
      quoteMru,
      quoteNote: note,
      status: accept ? "ACCEPTED" : "QUOTED",
    },
  });
  revalidatePath("/admin/sourcing");
  return { ok: true };
}

export async function adminSaveSettings(entries: [string, string][]) {
  await requireAdmin();
  for (const [key, value] of entries) {
    if (!key.startsWith("PAY_")) continue;
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  revalidatePath("/admin/paiements");
  return { ok: true };
}

export async function adminCreateUser(formData: FormData): Promise<void> {
  await requireAdmin();
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const name = String(formData.get("name") ?? "").trim() || null;
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "CUSTOMER") === "ADMIN" ? "ADMIN" : "CUSTOMER";
  if (!phone || password.length < 6) return;
  const exists = await prisma.user.findUnique({ where: { phone } });
  if (exists) return;
  await prisma.user.create({
    data: { phone, name, role, passwordHash: hashPassword(password) },
  });
  revalidatePath("/admin/utilisateurs");
}

export async function adminUpdateUser(userId: string, formData: FormData): Promise<void> {
  await requireAdmin();
  const me = await getSessionUser();
  const name = String(formData.get("name") ?? "").trim() || null;
  const role = String(formData.get("role") ?? "CUSTOMER") === "ADMIN" ? "ADMIN" : "CUSTOMER";
  const password = String(formData.get("password") ?? "");
  const data: { name: string | null; role: "ADMIN" | "CUSTOMER"; passwordHash?: string } = { name, role };
  if (password.length >= 6) data.passwordHash = hashPassword(password);
  await prisma.user.update({ where: { id: userId }, data });
  // éviter de se retirer soi-même le rôle admin par accident
  if (me?.id === userId && role !== "ADMIN") {
    await prisma.user.update({ where: { id: userId }, data: { role: "ADMIN" } });
  }
  revalidatePath("/admin/utilisateurs");
}

export async function adminDeleteUser(userId: string) {
  await requireAdmin();
  const me = await getSessionUser();
  if (me?.id === userId) return { error: "cannot_delete_self" };
  // les commandes sont conservées (userId mis à null)
  await prisma.user.delete({ where: { id: userId } });
  revalidatePath("/admin/utilisateurs");
  return { ok: true };
}

export async function adminDeleteSourcing(id: string) {
  await requireAdmin();
  await prisma.sourcingRequest.delete({ where: { id } });
  revalidatePath("/admin/sourcing");
  return { ok: true };
}

export async function adminDeleteOrder(orderId: string) {
  await requireAdmin();
  const order = await prisma.order.findUniqueOrThrow({ where: { id: orderId } });
  if (!["CANCELLED", "DELIVERED"].includes(order.status)) return { error: "not_allowed" };
  await prisma.order.delete({ where: { id: orderId } });
  revalidatePath("/admin/commandes");
  return { ok: true };
}

export async function adminSetRole(userId: string, role: "ADMIN" | "CUSTOMER"): Promise<void> {
  const admin = await requireAdmin();
  if (admin.id === userId) return; // pas d'auto-rétrogradation
  await prisma.user.update({ where: { id: userId }, data: { role } });
  revalidatePath("/admin/utilisateurs");
}

export async function adminSaveProduct(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const data = {
    nameFr: String(formData.get("nameFr") ?? ""),
    nameAr: String(formData.get("nameAr") ?? ""),
    description: String(formData.get("description") ?? "") || null,
    descriptionAr: String(formData.get("descriptionAr") ?? "") || null,
    categoryId: String(formData.get("categoryId") ?? "") || null,
    basePriceCny: parseFloat(String(formData.get("basePriceCny") ?? "0")) || 0,
    moq: parseInt(String(formData.get("moq") ?? "1")) || 1,
    unit: String(formData.get("unit") ?? "pièce"),
    imageUrl: String(formData.get("imageUrl") ?? "") || null,
    featured: formData.get("featured") === "on",
    status: (String(formData.get("status") ?? "ACTIVE") as "ACTIVE" | "DRAFT" | "ARCHIVED"),
  };

  // Upload d'image (fichier) prioritaire sur l'URL
  const file = formData.get("imageFile") as File | null;
  if (file && file.size > 0) {
    if (file.size > 5 * 1024 * 1024) return;
    const buf = Buffer.from(await file.arrayBuffer());
    const ext = path.extname(file.name || ".jpg") || ".jpg";
    const dir = path.join(process.cwd(), "public", "uploads", "products");
    await mkdir(dir, { recursive: true });
    const fname = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    await writeFile(path.join(dir, fname), buf);
    data.imageUrl = `/uploads/products/${fname}`;
  }
  let productId = id;
  if (id) {
    await prisma.product.update({ where: { id }, data });
  } else {
    const slug = String(formData.get("slug") ?? data.nameFr)
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const created = await prisma.product.create({ data: { ...data, slug } });
    productId = created.id;
  }

  // Paliers de prix (JSON depuis le formulaire admin)
  const tiersRaw = String(formData.get("tiersJson") ?? "[]");
  try {
    const tiers = JSON.parse(tiersRaw) as { minQty: number; maxQty: number | null; priceCny: number }[];
    const valid = tiers.filter((t) => t.minQty > 0 && t.priceCny > 0);
    if (productId) {
      await prisma.priceTier.deleteMany({ where: { productId } });
      if (valid.length) {
        await prisma.priceTier.createMany({
          data: valid.map((t) => ({ ...t, productId })),
        });
      }
    }
  } catch {
    // JSON invalide : on ignore
  }

  revalidatePath("/admin/produits");
  revalidatePath("/catalogue");
}

export async function adminSaveCategory(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const nameFr = String(formData.get("nameFr") ?? "").trim();
  const nameAr = String(formData.get("nameAr") ?? "").trim();
  if (!nameFr || !nameAr) return;
  const slug = String(formData.get("slug") ?? nameFr)
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const description = String(formData.get("description") ?? "") || null;
  if (id) {
    await prisma.category.update({ where: { id }, data: { nameFr, nameAr, slug, description } });
  } else {
    await prisma.category.create({ data: { nameFr, nameAr, slug, description } });
  }
  revalidatePath("/admin/categories");
  revalidatePath("/catalogue");
}

export async function adminDeleteCategory(id: string) {
  await requireAdmin();
  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
  return { ok: true };
}

export async function adminDeleteProduct(id: string) {
  await requireAdmin();
  // Nettoyer les dépendances sans contrainte bloquante
  await prisma.priceTier.deleteMany({ where: { productId: id } });
  await prisma.cartItem.deleteMany({ where: { productId: id } });
  // Si le produit apparaît dans des commandes, on ne peut pas le supprimer
  // (historique des commandes) → on propose l'archivage à la place.
  const orderItems = await prisma.orderItem.count({ where: { productId: id } });
  if (orderItems > 0) {
    await prisma.product.update({ where: { id }, data: { status: "ARCHIVED" } });
    revalidatePath("/admin/produits");
    revalidatePath("/catalogue");
    return { ok: true as const, archived: true };
  }
  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/produits");
  revalidatePath("/catalogue");
  return { ok: true as const, archived: false };
}

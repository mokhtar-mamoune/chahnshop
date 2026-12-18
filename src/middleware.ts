import { NextRequest, NextResponse } from "next/server";

const CART_COOKIE = "chahnshop_cart";

export function middleware(req: NextRequest) {
  const res = NextResponse.next();
  if (!req.cookies.get(CART_COOKIE)) {
    const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
    res.cookies.set(CART_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico|json|js|css|txt)$).*)"],
};

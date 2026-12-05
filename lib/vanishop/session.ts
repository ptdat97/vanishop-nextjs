import "server-only";

import { cookies } from "next/headers";

/**
 * Phiên khách: token Bearer của Storefront API (ADR-024) trong cookie httpOnly — trình duyệt không thấy token.
 * Hết hạn theo VaniShop (`VANI_CUSTOMER_TOKEN_TTL_DAYS`, mặc định 90 ngày); token bị thu hồi → 401 → xoá cookie.
 */
const SESSION_COOKIE = "vs_customer";
const SESSION_MAX_AGE = 60 * 60 * 24 * 90;

export async function customerToken(): Promise<string | null> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  return value && /^[A-Za-z0-9]{20,200}$/.test(value) ? value : null;
}

export async function startSession(token: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

import "server-only";

import { cookies } from "next/headers";

/**
 * Phiên khách: token Bearer của Storefront API (Sanctum, ADR-057) trong cookie httpOnly — trình duyệt không thấy token.
 * Hết hạn theo VaniShop (`VANI_CUSTOMER_TOKEN_TTL_DAYS`, mặc định 90 ngày); token bị thu hồi → 401 → xoá cookie.
 * Dạng token do VaniShop quyết định (hiện là `<id>|<chuỗi>`): chỉ chặn ký tự không hợp lệ trong header, không đoán độ dài.
 */
const SESSION_COOKIE = "vs_customer";
const SESSION_MAX_AGE = 60 * 60 * 24 * 90;

/** Token đặt được vào `Authorization: Bearer` (ASCII in được, không khoảng trắng). */
export function isSessionToken(value: string | undefined): value is string {
  return value !== undefined && /^[\x21-\x7e]{1,512}$/.test(value);
}

export async function customerToken(): Promise<string | null> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  return isSessionToken(value) ? value : null;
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

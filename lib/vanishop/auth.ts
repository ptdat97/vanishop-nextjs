import "server-only";

import { cookies, headers } from "next/headers";
import { forgetCart, guestCartRef } from "./cart";
import { clientOf, storefrontApi, unwrap } from "./client";
import type { paths } from "./generated/storefront";
import { currentMarket } from "./market";
import { customerToken, endSession, startSession } from "./session";

export type Customer = paths["/me"]["get"]["responses"]["200"]["content"]["application/json"]["data"];
export type RegisterInput = paths["/auth/register"]["post"]["requestBody"]["content"]["application/json"];
export type RegistrationPending = paths["/auth/register"]["post"]["responses"]["202"]["content"]["application/json"]["data"];

export const DEVICE = "vanishop-nextjs";

/** Client cho bước đăng nhập: gửi kèm token giỏ vãng lai để VaniShop gộp giỏ vào tài khoản. */
async function authApi(cartToken?: string | null) {
  return storefrontApi({ cartToken, client: clientOf(await headers()), market: await currentMarket() });
}

/** Sau khi có token: lưu phiên, bỏ cookie giỏ vãng lai (giỏ đã gộp vào tài khoản, đọc qua `/me/cart`). */
export async function signedIn(token: string, merged: boolean): Promise<void> {
  await startSession(token);
  if (merged) await forgetCart();
}

export async function login(email: string, password: string): Promise<void> {
  const cart = await guestCartRef();
  const result = unwrap(
    await (await authApi(cart?.token)).POST("/auth/login", { body: { email, password, device: DEVICE, cart_id: cart?.id ?? null } }),
  );
  await signedIn(result.meta.token, cart !== null);
}

/** Đăng ký: cửa hàng tự chấp nhận → đã đăng nhập (null); cần xác minh → trạng thái chờ (link email hoặc mã OTP). */
export async function register(input: Omit<RegisterInput, "device" | "cart_id">): Promise<RegistrationPending | null> {
  const cart = await guestCartRef();
  const response = await (
    await authApi(cart?.token)
  ).POST("/auth/register", {
    body: { ...input, device: DEVICE, cart_id: cart?.id ?? null },
  });
  const result = unwrap(response);
  if (!("meta" in result)) return result.data;
  await signedIn(result.meta.token, cart !== null);
  return null;
}

export async function verifyRegistration(token: string): Promise<void> {
  const cart = await guestCartRef();
  const result = unwrap(
    await (await authApi(cart?.token)).POST("/auth/register/verify", { body: { token, device: DEVICE, cart_id: cart?.id ?? null } }),
  );
  await signedIn(result.meta.token, cart !== null);
}

export async function verifyRegistrationOtp(phone: string, code: string): Promise<void> {
  const cart = await guestCartRef();
  const result = unwrap(
    await (
      await authApi(cart?.token)
    ).POST("/auth/register/verify-otp", {
      body: { phone, code, device: DEVICE, cart_id: cart?.id ?? null },
    }),
  );
  await signedIn(result.meta.token, cart !== null);
}

/** Luôn 202 (không lộ email có tài khoản hay không). */
export async function forgotPassword(email: string): Promise<void> {
  unwrap(await (await authApi()).POST("/auth/password/forgot", { body: { email } }));
}

/** `email` + `token` từ link trong email. Thu hồi mọi phiên của tài khoản; khách đăng nhập lại bằng mật khẩu mới. */
export async function resetPassword(email: string, token: string, password: string, confirmation: string): Promise<void> {
  unwrap(await (await authApi()).POST("/auth/password/reset", { body: { email, token, password, password_confirmation: confirmation } }));
  await endSession();
}

/** Xác minh email mới sau khi đổi trong hồ sơ (`email` + `token` từ link) — không đăng nhập. */
export async function verifyEmail(email: string, token: string): Promise<void> {
  unwrap(await (await authApi()).POST("/auth/email/verify", { body: { email, token } }));
}

/** Huỷ nhận tin marketing bằng token trong link email (G34, Core 0.5.163) — không cần đăng nhập. Trả kênh đã huỷ. */
export async function unsubscribe(token: string): Promise<string> {
  return unwrap(await (await authApi()).POST("/auth/unsubscribe", { body: { token } })).data.channel;
}

export async function logout(): Promise<void> {
  const token = await customerToken();
  if (token) {
    // Token đã hết hạn cũng coi như đăng xuất xong.
    await storefrontApi({ customerToken: token, client: clientOf(await headers()), market: await currentMarket() })
      .POST("/auth/logout", {})
      .catch(() => undefined);
  }
  await endSession();
  (await cookies()).delete("vs_orders");
}

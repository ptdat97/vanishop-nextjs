import "server-only";

import { headers } from "next/headers";
import { DEVICE, signedIn } from "./auth";
import { guestCartRef } from "./cart";
import { clientOf, pluginApi, unwrap } from "./client";
import type { paths } from "./generated/plugins/PhoneOtpLogin";
import { currentMarket } from "./market";

/** Plugin `vani.phone-otp-login`: đăng nhập bằng mã OTP gửi tới SĐT (SĐT chưa có tài khoản → tạo mới). */
export const PHONE_OTP_LOGIN_PLUGIN = "vani.phone-otp-login";

export type OtpRequested = paths["/otp/request"]["post"]["responses"]["202"]["content"]["application/json"]["data"];

async function api(cartToken?: string | null) {
  return pluginApi<paths>("/x/vani-phone-otp-login", { cartToken, client: clientOf(await headers()), market: await currentMarket() });
}

/** Gửi mã; trả kênh đã gửi và số giây mã còn hiệu lực. */
export async function requestOtp(phone: string): Promise<OtpRequested> {
  return unwrap(await (await api()).POST("/otp/request", { body: { phone } })).data;
}

/** Đổi mã lấy phiên khách; gửi kèm giỏ vãng lai để gộp vào tài khoản như đăng nhập email (G30 đóng ở Core 0.5.161). */
export async function verifyOtp(phone: string, code: string): Promise<void> {
  const cart = await guestCartRef();
  const result = unwrap(
    await (await api(cart?.token)).POST("/otp/verify", { body: { phone, code, device: DEVICE, cart_id: cart?.id ?? null } }),
  );
  await signedIn(result.meta.token, cart !== null);
}

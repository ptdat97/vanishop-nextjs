import "server-only";

import { headers } from "next/headers";
import { clientOf, pluginApi, unwrap } from "./client";
import type { paths } from "./generated/plugins/PhoneOtpLogin";
import { startSession } from "./session";

/** Plugin `vani.phone-otp-login`: đăng nhập bằng mã OTP gửi tới SĐT (SĐT chưa có tài khoản → tạo mới). */
export const PHONE_OTP_LOGIN_PLUGIN = "vani.phone-otp-login";

export type OtpRequested = paths["/otp/request"]["post"]["responses"]["202"]["content"]["application/json"]["data"];

async function api() {
  return pluginApi<paths>("/x/vani-phone-otp-login", { client: clientOf(await headers()) });
}

/** Gửi mã; trả kênh đã gửi và số giây mã còn hiệu lực. */
export async function requestOtp(phone: string): Promise<OtpRequested> {
  return unwrap(await (await api()).POST("/otp/request", { body: { phone } })).data;
}

/**
 * Đổi mã lấy phiên khách.
 * GAP-G30: API không nhận `cart_id` → giỏ vãng lai không được gộp. Giữ cookie `vs_cart` (không gọi `forgetCart`) để
 * đăng xuất vẫn thấy lại giỏ đó; trang đăng nhập OTP báo trước cho khách.
 */
export async function verifyOtp(phone: string, code: string): Promise<void> {
  const result = unwrap(await (await api()).POST("/otp/verify", { body: { phone, code, device: "vanishop-nextjs" } }));
  await startSession(result.meta.token);
}

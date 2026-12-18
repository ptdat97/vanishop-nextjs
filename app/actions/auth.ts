"use server";

import { formFailure, safeBack, type FormResult } from "lib/action-result";
import * as auth from "lib/vanishop/auth";
import { requestOtp, verifyOtp } from "lib/vanishop/otp-login";
import { startSocial } from "lib/vanishop/social";
import { redirect } from "next/navigation";

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

export async function loginAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  try {
    await auth.login(text(form, "email"), String(form.get("password") ?? ""));
  } catch (error) {
    return formFailure(error);
  }
  redirect(safeBack(form.get("quay-lai")));
}

export async function registerAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  let pending;
  try {
    pending = await auth.register({
      full_name: text(form, "full_name"),
      email: text(form, "email"),
      phone: text(form, "phone"),
      password: String(form.get("password") ?? ""),
      password_confirmation: String(form.get("password_confirmation") ?? ""),
      marketing_email: form.get("marketing_email") === "1",
    });
  } catch (error) {
    return formFailure(error);
  }
  // `reason` (Core 0.5.197): email/SĐT đã từng đặt hàng → giải thích vì sao vẫn phải xác minh dù cửa hàng không bắt xác minh.
  const existing = pending?.reason === "existing_customer";
  if (pending?.status === "verify_otp")
    redirect(`/tai-khoan/dang-ky/nhap-ma?sdt=${encodeURIComponent(pending.phone)}${existing ? "&khach-cu=1" : ""}`);
  if (pending && existing)
    return {
      ok: true,
      message: `Email hoặc số điện thoại bạn nhập đã từng đặt hàng tại cửa hàng, nên cần xác minh để bảo vệ lịch sử đơn. Đã gửi link xác minh tới ${pending.email} — mở email để hoàn tất đăng ký.`,
    };
  if (pending) return { ok: true, message: `Đã gửi link xác minh tới ${pending.email}. Mở email để hoàn tất đăng ký.` };
  redirect(safeBack(form.get("quay-lai")));
}

export async function verifyRegistrationAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  try {
    await auth.verifyRegistration(text(form, "token"));
  } catch (error) {
    return formFailure(error);
  }
  redirect("/tai-khoan");
}

export async function verifyOtpAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  try {
    await auth.verifyRegistrationOtp(text(form, "phone"), text(form, "code"));
  } catch (error) {
    return formFailure(error);
  }
  redirect("/tai-khoan");
}

export async function forgotPasswordAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  try {
    await auth.forgotPassword(text(form, "email"));
  } catch (error) {
    return formFailure(error);
  }
  return { ok: true, message: "Nếu email này có tài khoản, chúng tôi đã gửi link đặt lại mật khẩu." };
}

export async function resetPasswordAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  try {
    await auth.resetPassword(
      text(form, "email"),
      text(form, "token"),
      String(form.get("password") ?? ""),
      String(form.get("password_confirmation") ?? ""),
    );
  } catch (error) {
    return formFailure(error);
  }
  redirect("/tai-khoan/dang-nhap?da-doi-mat-khau=1");
}

export async function verifyEmailAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  try {
    await auth.verifyEmail(text(form, "email"), text(form, "token"));
  } catch (error) {
    return formFailure(error);
  }
  return { ok: true, message: "Đã xác minh email." };
}

export async function logoutAction(): Promise<void> {
  await auth.logout();
  redirect("/");
}

/** Bước 1 đăng nhập OTP: gửi mã rồi sang bước nhập mã (giữ SĐT, kênh, hạn mã trên URL). */
export async function requestLoginOtpAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  const phone = text(form, "phone");
  let sent;
  try {
    sent = await requestOtp(phone);
  } catch (error) {
    return formFailure(error);
  }
  const query = new URLSearchParams({
    sdt: phone,
    kenh: sent.channel,
    "het-han": String(sent.expires_in),
    "quay-lai": safeBack(form.get("quay-lai")),
  });
  redirect(`/tai-khoan/dang-nhap/sdt/nhap-ma?${query}`);
}

export async function verifyLoginOtpAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  try {
    await verifyOtp(text(form, "phone"), text(form, "code"));
  } catch (error) {
    return formFailure(error);
  }
  redirect(safeBack(form.get("quay-lai")));
}

/** Nút đăng nhập mạng xã hội: chuyển sang nhà cung cấp (URL do VaniShop trả, G32). */
export async function startSocialAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  let url;
  try {
    url = await startSocial(text(form, "provider"), safeBack(form.get("quay-lai")));
  } catch (error) {
    return formFailure(error);
  }
  redirect(url);
}

const CHANNELS: Record<string, string> = { email: "email", sms: "SMS", zalo: "Zalo" };

/** Trang huỷ nhận tin: khách bấm xác nhận mới huỷ (trình quét link của hộp thư không tự huỷ). */
export async function unsubscribeAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  try {
    const channel = await auth.unsubscribe(text(form, "token"));
    return { ok: true, message: `Đã huỷ nhận ưu đãi qua ${CHANNELS[channel] ?? channel}.` };
  } catch (error) {
    return formFailure(error);
  }
}

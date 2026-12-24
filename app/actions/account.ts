"use server";

import { getT, localHref } from "lib/i18n/server";
import { formFailure, type FormResult } from "lib/action-result";
import * as account from "lib/vanishop/account";
import { endSession } from "lib/vanishop/session";
import { mergeWishlist, setWishlisted } from "lib/vanishop/wishlist";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const nullable = (form: FormData, key: string) => text(form, key) || null;

async function run(work: () => Promise<unknown>, path: string, message: string): Promise<FormResult> {
  try {
    await work();
  } catch (error) {
    return formFailure(error);
  }
  revalidatePath(path);
  return { ok: true, message };
}

export async function updateProfileAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  const t = await getT();
  return run(
    () =>
      account.updateProfile({
        full_name: text(form, "full_name"),
        email: nullable(form, "email"),
        birth_date: nullable(form, "birth_date"),
        gender: (nullable(form, "gender") as "female" | "male" | "other" | null) ?? null,
      }),
    "/tai-khoan/ho-so",
    t("Đã lưu hồ sơ."),
  );
}

export async function changePasswordAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  const t = await getT();
  return run(
    () =>
      account.changePassword(
        nullable(form, "current_password"),
        String(form.get("password") ?? ""),
        String(form.get("password_confirmation") ?? ""),
      ),
    "/tai-khoan/ho-so",
    t("Đã đổi mật khẩu."),
  );
}

export async function resendVerificationAction(): Promise<FormResult> {
  const t = await getT();
  return run(() => account.resendEmailVerification(), "/tai-khoan/ho-so", t("Đã gửi lại link xác minh email."));
}

export async function marketingAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  const t = await getT();
  return run(() => account.setConsent("email", form.get("granted") === "1"), "/tai-khoan/ho-so", t("Đã lưu lựa chọn nhận tin."));
}

function addressInput(form: FormData): account.AddressInput {
  return {
    label: nullable(form, "label"),
    full_name: text(form, "full_name"),
    phone: text(form, "phone"),
    country_code: nullable(form, "country_code"),
    city: nullable(form, "city"),
    region: nullable(form, "region"),
    postal_code: nullable(form, "postal_code"),
    province_code: nullable(form, "province_code"),
    ward_code: nullable(form, "ward_code"),
    street_line: text(form, "street_line"),
    is_default: form.get("is_default") === "1",
  };
}

export async function saveAddressAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  const id = Number(form.get("id") ?? 0);
  try {
    if (id) await account.updateAddress(id, addressInput(form));
    else await account.createAddress(addressInput(form));
  } catch (error) {
    return formFailure(error);
  }
  revalidatePath("/tai-khoan/dia-chi");
  redirect(await localHref("/tai-khoan/dia-chi"));
}

export async function deleteAddressAction(id: number): Promise<FormResult> {
  const t = await getT();
  return run(() => account.deleteAddress(id), "/tai-khoan/dia-chi", t("Đã xoá địa chỉ."));
}

export async function defaultAddressAction(id: number): Promise<FormResult> {
  const t = await getT();
  return run(() => account.updateAddress(id, { is_default: true }), "/tai-khoan/dia-chi", t("Đã đặt làm mặc định."));
}

export async function sendDeletionCodeAction(): Promise<FormResult> {
  const t = await getT();
  try {
    const sent = await account.sendDeletionCode();
    return {
      ok: true,
      message: t("Đã gửi mã qua {channel}. Mã có hiệu lực {minutes} phút.", {
        channel: sent.channel,
        minutes: Math.round(sent.expires_in / 60),
      }),
    };
  } catch (error) {
    return formFailure(error);
  }
}

export async function deleteAccountAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  try {
    await account.deleteAccount({ password: nullable(form, "password"), code: nullable(form, "code") });
  } catch (error) {
    return formFailure(error);
  }
  await endSession();
  redirect(await localHref("/?da-xoa-tai-khoan=1"));
}

/** Nút tim / nút bỏ khỏi danh sách yêu thích (plugin `vani.wishlist`). `ids` null = chưa đăng nhập. */
/** Gộp danh sách yêu thích của trình duyệt sau khi đăng nhập (như wishlist.js của Blade). */
export async function mergeWishlistAction(productIds: number[]): Promise<{ ids: number[] | null }> {
  const ids = await mergeWishlist(productIds.filter((id) => Number.isInteger(id) && id > 0).slice(0, 100));
  revalidatePath("/tai-khoan/yeu-thich");
  return { ids };
}

export async function setWishlistedAction(productId: number, wanted: boolean): Promise<{ ids: number[] | null }> {
  const ids = await setWishlisted(productId, wanted);
  revalidatePath("/tai-khoan/yeu-thich");
  return { ids };
}

"use server";

import { getT } from "lib/i18n/server";
import { formFailure, type FormResult } from "lib/action-result";
import { getMe } from "lib/vanishop/account";
import { cancelWaiting, subscribe, unsubscribe } from "lib/vanishop/back-in-stock";
import { revalidatePath } from "next/cache";

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim() || null;

async function run(work: () => Promise<void>, message: string): Promise<FormResult> {
  try {
    await work();
    return { ok: true, message };
  } catch (error) {
    return formFailure(error);
  }
}

export async function waitForStockAction(variantId: number, form: FormData): Promise<FormResult> {
  const t = await getT();
  return run(
    () => subscribe(variantId, { email: text(form, "email"), phone: text(form, "phone") }),
    t("Chúng tôi sẽ báo bạn khi có hàng."),
  );
}

/** Liên hệ của khách đăng nhập để điền sẵn (trang sản phẩm dùng chung cho mọi khách nên hỏi sau khi form hiện). */
export async function savedContactAction(): Promise<{ email: string | null; phone: string | null } | null> {
  const me = await getMe();
  return me ? { email: me.email ?? null, phone: me.phone ?? null } : null;
}

export async function cancelWaitingAction(id: number): Promise<FormResult> {
  const t = await getT();
  const result = await run(() => cancelWaiting(id), t("Đã huỷ nhận tin báo có hàng."));
  revalidatePath("/tai-khoan/bao-co-hang");
  return result;
}

export async function unsubscribeWaitingAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  const t = await getT();
  return run(() => unsubscribe(String(form.get("token") ?? "")), t("Đã huỷ. Bạn sẽ không nhận tin báo có hàng của sản phẩm này nữa."));
}

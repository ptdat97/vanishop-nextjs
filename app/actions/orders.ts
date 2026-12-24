"use server";

import { getT } from "lib/i18n/server";
import { formFailure, type FormResult } from "lib/action-result";
import type { Order } from "lib/vanishop/checkout";
import * as orders from "lib/vanishop/orders";
import { revalidatePath } from "next/cache";

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const nullable = (form: FormData, key: string) => text(form, key) || null;
const photos = (form: FormData, key: string) => form.getAll(key).filter((value): value is File => value instanceof File && value.size > 0);

/** Thao tác trên đơn: trang đơn vãng lai và trang tài khoản cùng hiện đơn → làm mới cả hai. */
async function run(id: string, work: () => Promise<unknown>, message: string): Promise<FormResult> {
  try {
    await work();
  } catch (error) {
    return formFailure(error);
  }
  revalidatePath(`/don-hang/${id}`);
  revalidatePath(`/tai-khoan/don-hang/${id}`);
  return { ok: true, message };
}

export async function cancelOrderAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  const t = await getT();
  const id = text(form, "order");
  return run(
    id,
    () =>
      orders.cancelOrder(id, {
        reason_code: nullable(form, "reason_code"),
        reason: nullable(form, "reason"),
      }),
    t("Đã huỷ đơn."),
  );
}

export async function confirmReceivedAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  const t = await getT();
  const id = text(form, "order");
  return run(id, () => orders.confirmReceived(id, form.get("waive_returns") === "1"), t("Cảm ơn bạn đã xác nhận."));
}

/**
 * Yêu cầu đổi/trả từ form (G37): ô `qty-<dòng>` (0 = không trả dòng đó), `exchange-<dòng>` (biến thể đổi). Đổi hàng thì
 * mọi dòng chọn phải có biến thể đổi — VaniShop kiểm và trả lỗi theo ô `lines`.
 */
export async function requestReturnAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  const t = await getT();
  const id = text(form, "order");
  const resolution = text(form, "resolution") === "exchange" ? "exchange" : "refund";
  const lines: orders.ReturnLineInput[] = [];
  for (const [key, value] of form.entries()) {
    const match = /^qty-(\d+)$/.exec(key);
    const quantity = Number(value);
    if (!match || !Number.isInteger(quantity) || quantity < 1) continue;
    const exchange = Number(form.get(`exchange-${match[1]}`));
    lines.push({
      order_line_id: Number(match[1]),
      quantity,
      exchange_variant_id: resolution === "exchange" && exchange > 0 ? exchange : null,
    });
  }
  if (lines.length === 0) {
    return { ok: false, code: "validation.failed", message: t("Chọn số lượng cho ít nhất một sản phẩm."), fields: {} };
  }
  return run(
    id,
    () =>
      orders.requestReturn(
        id,
        { resolution, lines, reason_code: text(form, "reason_code"), note: nullable(form, "note") },
        photos(form, "photos"),
        text(form, "idempotency_key"),
      ),
    t("Đã gửi yêu cầu. Cửa hàng sẽ duyệt và liên hệ bạn."),
  );
}

export async function cancelReturnAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  const t = await getT();
  const id = text(form, "order");
  return run(id, () => orders.cancelReturn(id, text(form, "return")), t("Đã huỷ yêu cầu."));
}

export async function returnShippedAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  const t = await getT();
  const id = text(form, "order");
  return run(
    id,
    () => orders.markReturnShipped(id, text(form, "return"), nullable(form, "tracking_number")),
    t("Đã ghi nhận bạn gửi hàng về."),
  );
}

export async function addReturnPhotosAction(_: FormResult | null, form: FormData): Promise<FormResult> {
  const t = await getT();
  const id = text(form, "order");
  const files = photos(form, "photos");
  if (files.length === 0) return { ok: false, code: "validation.failed", message: t("Chọn ít nhất một ảnh."), fields: {} };
  return run(id, () => orders.addReturnPhotos(id, text(form, "return"), files), t("Đã gửi ảnh."));
}

export type TrackResult = { ok: true; order: Order } | Extract<FormResult, { ok: false }>;

/** Tra cứu đơn (số đơn + SĐT): thông tin bị che, chỉ xem. */
export async function trackOrderAction(_: TrackResult | null, form: FormData): Promise<TrackResult> {
  const t = await getT();
  try {
    const order = await orders.trackOrder(text(form, "number"), text(form, "phone"));
    if (!order) return { ok: false, code: "http.404", message: t("Không tìm thấy đơn với số đơn và số điện thoại này."), fields: {} };
    return { ok: true, order };
  } catch (error) {
    return formFailure(error);
  }
}

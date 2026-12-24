import "server-only";

import { getT } from "lib/i18n/server";
import { headers } from "next/headers";
import { orderApi, type Order } from "./checkout";
import { clientOf, storefrontApi, unwrap } from "./client";
import { VaniApiError } from "./errors";
import type { paths } from "./generated/storefront";

/**
 * Sau bán (N4): tra cứu đơn, huỷ, xác nhận đã nhận, đổi/trả. Mọi thao tác `/orders/{id}*` đi qua `orderApi` — token
 * xem đơn trong cookie hoặc Bearer của khách là chủ đơn (G38) — nên trang đơn vãng lai và trang tài khoản dùng chung.
 */
export type ReturnForm = NonNullable<
  paths["/orders/{order}/returns/form"]["get"]["responses"]["200"]["content"]["application/json"]["data"]
>;
export type OrderReturn = Order["returns"][number];
export type CancelInput = NonNullable<paths["/orders/{order}/cancel"]["post"]["requestBody"]>["content"]["application/json"];
export type ReturnLineInput = { order_line_id: number; quantity: number; exchange_variant_id?: number | null };
export type ReturnInput = { resolution: "refund" | "exchange"; lines: ReturnLineInput[]; reason_code: string; note?: string | null };

async function api(id: string) {
  const client = await orderApi(id);
  if (!client) throw new VaniApiError(404, "http.404", (await getT())("Không tìm thấy đơn."));
  return client;
}

const path = (order: string) => ({ params: { path: { order } } });
const returnPath = (order: string, ret: string) => ({ params: { path: { order, return: ret } } });

/** Tra cứu bằng số đơn + SĐT: thông tin bị che, không có thao tác (không có token). Không thấy → null. */
export async function trackOrder(number: string, phone: string): Promise<Order | null> {
  const guest = storefrontApi({ client: clientOf(await headers()) });
  try {
    return unwrap(await guest.GET("/orders/track", { params: { query: { number, phone } } })).data;
  } catch (error) {
    if (error instanceof VaniApiError && error.status === 404) return null;
    throw error;
  }
}

/** Dữ liệu form đổi/trả (G37); không còn gì đổi/trả được → null. */
export async function getReturnForm(id: string): Promise<ReturnForm | null> {
  return unwrap(await (await api(id)).GET("/orders/{order}/returns/form", path(id))).data ?? null;
}

/** Huỷ đơn: `reason_code` là `code` trong `order.cancellation_reasons` (0.5.166) — VaniShop kiểm, sai → lỗi theo ô. */
export async function cancelOrder(id: string, input: { reason_code: string | null; reason: string | null }): Promise<Order> {
  return unwrap(await (await api(id)).POST("/orders/{order}/cancel", { ...path(id), body: input as CancelInput })).data;
}

export async function confirmReceived(id: string, waiveReturns: boolean): Promise<Order> {
  return unwrap(await (await api(id)).POST("/orders/{order}/received", { ...path(id), body: { waive_returns: waiveReturns } })).data;
}

/**
 * Gửi yêu cầu đổi/trả. Có ảnh → multipart (`lines[0][order_line_id]`…, `photos[]`), không có → JSON. `Idempotency-Key`
 * do form sinh một lần (gửi lại cùng khoá → cùng yêu cầu).
 */
export async function requestReturn(id: string, input: ReturnInput, photos: File[], idempotencyKey: string): Promise<Order> {
  const client = await api(id);
  const options = { ...path(id), params: { ...path(id).params, header: { "Idempotency-Key": idempotencyKey } } };
  if (photos.length === 0) {
    return unwrap(await client.POST("/orders/{order}/returns", { ...options, body: input })).data;
  }
  const form = new FormData();
  form.set("resolution", input.resolution);
  form.set("reason_code", input.reason_code);
  if (input.note) form.set("note", input.note);
  input.lines.forEach((line, index) => {
    form.set(`lines[${index}][order_line_id]`, String(line.order_line_id));
    form.set(`lines[${index}][quantity]`, String(line.quantity));
    if (line.exchange_variant_id) form.set(`lines[${index}][exchange_variant_id]`, String(line.exchange_variant_id));
  });
  for (const photo of photos) form.append("photos[]", photo);
  return unwrap(await client.POST("/orders/{order}/returns", { ...options, body: input, bodySerializer: () => form })).data;
}

export async function cancelReturn(id: string, ret: string): Promise<Order> {
  return unwrap(await (await api(id)).POST("/orders/{order}/returns/{return}/cancel", returnPath(id, ret))).data;
}

export async function markReturnShipped(id: string, ret: string, trackingNumber: string | null): Promise<Order> {
  return unwrap(
    await (
      await api(id)
    ).POST("/orders/{order}/returns/{return}/shipped", { ...returnPath(id, ret), body: { tracking_number: trackingNumber } }),
  ).data;
}

export async function addReturnPhotos(id: string, ret: string, photos: File[]): Promise<Order> {
  const form = new FormData();
  for (const photo of photos) form.append("photos[]", photo);
  return unwrap(
    await (
      await api(id)
    ).POST("/orders/{order}/returns/{return}/photos", {
      ...returnPath(id, ret),
      body: { photos: [] },
      bodySerializer: () => form,
    }),
  ).data;
}

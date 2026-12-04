"use server";

import { placeOrder, quote, retryPayment, type CheckoutInput, type Quote } from "lib/vanishop/checkout";
import { VaniApiError } from "lib/vanishop/errors";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type CheckoutIssue = { code: string; field: string | null; message: string };
export type CheckoutFailure = { ok: false; code: string; message: string; issues: CheckoutIssue[]; details?: unknown };

function failure(error: unknown): CheckoutFailure {
  if (!(error instanceof VaniApiError) || error.status >= 500) throw error;
  const details = error.details as { issues?: CheckoutIssue[] } | { field: string; messages: string[] }[] | undefined;
  const issues = Array.isArray(details)
    ? details.map((d) => ({ code: "validation.failed", field: d.field, message: d.messages[0] ?? error.message }))
    : (details?.issues ?? []);
  return { ok: false, code: error.code, message: error.message, issues, details: error.details };
}

export async function quoteCheckout(input: CheckoutInput): Promise<{ ok: true; quote: Quote | null } | CheckoutFailure> {
  try {
    return { ok: true, quote: await quote(input) };
  } catch (error) {
    return failure(error);
  }
}

/** Đặt hàng; thành công → trang đơn (`/don-hang/{id}`, cùng URL với Blade). */
export async function submitOrder(input: CheckoutInput, idempotencyKey: string): Promise<CheckoutFailure> {
  let orderId: string;
  try {
    const placed = await placeOrder(input, idempotencyKey);
    if (!placed) return { ok: false, code: "cart.not_found", message: "Giỏ hàng không còn.", issues: [] };
    orderId = placed.order.id;
  } catch (error) {
    return failure(error);
  }
  redirect(`/don-hang/${orderId}?moi=1`);
}

/** Thanh toán lại từ trang đơn. Trang đơn tải lại để hiện `payment.action` mới (QR, hướng dẫn). */
export async function retryOrderPayment(orderId: string): Promise<{ ok: true; message: string } | CheckoutFailure> {
  try {
    const payment = await retryPayment(orderId);
    if (!payment) return { ok: false, code: "http.404", message: "Không tìm thấy đơn.", issues: [] };
    revalidatePath(`/don-hang/${orderId}`);
    return { ok: true, message: payment.error ?? "Đã tạo lại yêu cầu thanh toán." };
  } catch (error) {
    return failure(error);
  }
}

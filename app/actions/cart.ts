"use server";

import { addLine, removeLine, selectLines, setLineQuantity, setVouchers, type RejectedVoucher } from "lib/vanishop/cart";
import { VaniApiError } from "lib/vanishop/errors";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type CartActionResult = { ok: true; itemCount: number; rejected?: RejectedVoucher[] } | { ok: false; code: string; message: string };

/** Lỗi nghiệp vụ của Cart API (mã + câu theo ngôn ngữ của API) trả về cho form; lỗi khác ném tiếp. */
async function run(
  action: () => Promise<{ item_count: number }>,
  extra: Partial<{ rejected: RejectedVoucher[] }> = {},
): Promise<CartActionResult> {
  try {
    const cart = await action();
    revalidatePath("/gio-hang");
    return { ok: true, itemCount: cart.item_count, ...extra };
  } catch (error) {
    if (error instanceof VaniApiError && error.status < 500) return { ok: false, code: error.code, message: error.message };
    throw error;
  }
}

/**
 * Thêm cả combo (plugin `vani.bundles`). GAP-G39: Storefront API chỉ thêm từng dòng; Blade thêm cả bộ một lần
 * (`Carts::addLines`, lỗi một món thì không thêm món nào). Ở đây thêm lần lượt — món sau lỗi thì các món trước đã vào giỏ.
 */
export async function addBundle(items: { variantId: number; quantity: number }[]): Promise<CartActionResult> {
  return run(async () => {
    let cart: { item_count: number } | null = null;
    for (const item of items) cart = await addLine(item.variantId, item.quantity);
    if (!cart) throw new VaniApiError(422, "validation.failed", "Chọn phân loại cho từng món.");
    return cart;
  });
}

export async function addToCart(variantId: number, quantity = 1): Promise<CartActionResult> {
  return run(() => addLine(variantId, quantity));
}

/** Mua ngay: thêm và chỉ chọn dòng vừa thêm, rồi sang thanh toán. */
export async function buyNow(variantId: number, quantity = 1): Promise<CartActionResult> {
  const result = await run(() => addLine(variantId, quantity, true));
  if (result.ok) redirect("/thanh-toan");
  return result;
}

export async function changeQuantity(lineId: number, quantity: number): Promise<CartActionResult> {
  return run(() => (quantity <= 0 ? removeLine(lineId) : setLineQuantity(lineId, quantity)));
}

export async function deleteLine(lineId: number): Promise<CartActionResult> {
  return run(() => removeLine(lineId));
}

export async function toggleLine(lineId: number, selected: boolean): Promise<CartActionResult> {
  return run(() => selectLines([lineId], selected ? "select" : "deselect"));
}

export async function selectAll(lineIds: number[], selected: boolean): Promise<CartActionResult> {
  return run(() => selectLines(selected ? lineIds : [], "only"));
}

export async function applyVouchers(codes: string[]): Promise<CartActionResult> {
  let rejected: RejectedVoucher[] = [];
  return run(async () => {
    const result = await setVouchers(codes.map((c) => c.trim()).filter(Boolean));
    rejected = result.rejected;
    return result.cart;
  }).then((r) => (r.ok ? { ...r, rejected } : r));
}

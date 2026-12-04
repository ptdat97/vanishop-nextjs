import { getCart } from "lib/vanishop/cart";
import { NextResponse } from "next/server";

/** BFF: tóm tắt giỏ cho header (đọc phía client để trang catalog vẫn cache được). Không trả token. */
export async function GET() {
  const cart = await getCart();
  return NextResponse.json({ data: { item_count: cart?.item_count ?? 0 } }, { headers: { "Cache-Control": "private, no-store" } });
}

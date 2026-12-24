"use server";

import { getCart } from "lib/vanishop/cart";
import { chooseShipTo } from "lib/vanishop/market";

/** Đổi "Giao đến": ghi cookie rồi tính lại giỏ theo tiền tệ của nước mới (ADR-061 §4). */
export async function setShipToAction(country: string): Promise<void> {
  if (await chooseShipTo(country)) await getCart();
}

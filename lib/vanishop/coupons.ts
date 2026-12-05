import "server-only";

import { headers } from "next/headers";
import { currentCartRef } from "./cart";
import { clientOf, pluginApi, unwrap } from "./client";
import { customerToken } from "./session";
import type { paths } from "./generated/plugins/CouponCode";

/** Plugin `vani.coupon-code`: ví voucher của giỏ (mã công khai + mã riêng, mỗi mã tính thử trên giỏ). */
export const COUPON_CODE_PLUGIN = "vani.coupon-code";

export type Wallet = paths["/carts/{cart}/wallet"]["get"]["responses"]["200"]["content"]["application/json"];
export type WalletVoucher = Wallet["data"][number];

/** Ví của giỏ hiện tại; chưa có giỏ → null. Gọi khi plugin đang bật (`store.plugins`). */
export async function getWallet(): Promise<Wallet | null> {
  const ref = await currentCartRef();
  if (!ref) return null;
  // GAP-G28: route ví của plugin không nhận Bearer (thiếu `vani.customer:optional`) → 404 với giỏ của khách đăng nhập.
  if (ref.token === null) return null;
  const api = pluginApi<paths>("/x/vani-coupon-code", {
    cartToken: ref.token,
    customerToken: await customerToken(),
    client: clientOf(await headers()),
  });
  return unwrap(await api.GET("/carts/{cart}/wallet", { params: { path: { cart: ref.id } } }));
}

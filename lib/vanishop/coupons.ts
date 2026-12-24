import "server-only";

import { headers } from "next/headers";
import { currentCartRef } from "./cart";
import { clientOf, pluginApi, unwrap } from "./client";
import { currentMarket } from "./market";
import { customerToken } from "./session";
import type { paths } from "./generated/plugins/CouponCode";

/** Plugin `vani.coupon-code`: ví voucher của giỏ (mã công khai + mã riêng, mỗi mã tính thử trên giỏ). */
export const COUPON_CODE_PLUGIN = "vani.coupon-code";

export type Wallet = paths["/carts/{cart}/wallet"]["get"]["responses"]["200"]["content"]["application/json"];
export type WalletVoucher = Wallet["data"][number];
export type MyVouchers = paths["/mine"]["get"]["responses"]["200"]["content"]["application/json"]["data"];
export type MyVoucher = MyVouchers["usable"][number];

/** Ví của giỏ hiện tại; chưa có giỏ → null. Gọi khi plugin đang bật (`store.plugins`). */
export async function getWallet(): Promise<Wallet | null> {
  const ref = await currentCartRef();
  if (!ref) return null;
  const api = pluginApi<paths>("/x/vani-coupon-code", {
    cartToken: ref.token,
    customerToken: await customerToken(),
    client: clientOf(await headers()),
    market: await currentMarket(),
  });
  return unwrap(await api.GET("/carts/{cart}/wallet", { params: { path: { cart: ref.id } } }));
}

/** Mã của khách đăng nhập (trang `/tai-khoan/ma-giam-gia`): dùng được, đã dùng, hết hạn. Chưa đăng nhập → null. */
export async function getMyVouchers(): Promise<MyVouchers | null> {
  const token = await customerToken();
  if (!token) return null;
  const api = pluginApi<paths>("/x/vani-coupon-code", {
    customerToken: token,
    client: clientOf(await headers()),
    market: await currentMarket(),
  });
  return unwrap(await api.GET("/mine")).data;
}

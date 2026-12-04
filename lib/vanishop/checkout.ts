import "server-only";

import { cookies, headers } from "next/headers";
import { cache } from "react";
import { cartApi, forgetCart } from "./cart";
import { cached, clientOf, storefrontApi, unwrap } from "./client";
import type { components, paths } from "./generated/storefront";

export type CheckoutInput = components["schemas"]["CheckoutInput"];
export type Quote = paths["/checkout/{cart}/quote"]["post"]["responses"]["200"]["content"]["application/json"]["data"];
export type PlacedOrder = paths["/checkout/{cart}/orders"]["post"]["responses"]["201"]["content"]["application/json"]["data"];
export type Order = paths["/orders/{order}"]["get"]["responses"]["200"]["content"]["application/json"]["data"];
export type Payment = paths["/payments/{payment}"]["get"]["responses"]["200"]["content"]["application/json"]["data"];
export type Division = { code: string; name: string };

const ORDERS_COOKIE = "vs_orders";
const ORDERS_KEPT = 10;

/** Đơn khách vãng lai đã đặt trên trình duyệt này: id → token xem đơn (+ id khoản thanh toán, GAP-G21). */
type OrderAccess = Record<string, { t: string; p?: string }>;

async function orderAccess(): Promise<OrderAccess> {
  try {
    const value: unknown = JSON.parse((await cookies()).get(ORDERS_COOKIE)?.value ?? "{}");
    return value && typeof value === "object" ? (value as OrderAccess) : {};
  } catch {
    return {};
  }
}

async function rememberOrder(id: string, token: string, paymentId: string | null): Promise<void> {
  const access = await orderAccess();
  const next = Object.fromEntries(
    [[id, { t: token, ...(paymentId ? { p: paymentId } : {}) }] as const, ...Object.entries(access).filter(([key]) => key !== id)].slice(
      0,
      ORDERS_KEPT,
    ),
  );
  (await cookies()).set(ORDERS_COOKIE, JSON.stringify(next), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
}

export const getProvinces = cache(
  async (): Promise<Division[]> => unwrap(await storefrontApi().GET("/address/provinces", { fetch: cached(["address"], 86400) })).data,
);

export async function getWards(province: string): Promise<Division[]> {
  return unwrap(
    await storefrontApi().GET("/address/provinces/{province}/wards", {
      params: { path: { province } },
      fetch: cached(["address", `wards:${province}`], 86400),
    }),
  ).data;
}

/** Tính tổng (không ghi) trên dòng đã chọn của giỏ và mã giảm giá trên giỏ. */
export async function quote(input: CheckoutInput): Promise<Quote | null> {
  const cart = await cartApi();
  if (!cart) return null;
  return unwrap(await cart.api.POST("/checkout/{cart}/quote", { params: { path: { cart: cart.ref.id } }, body: input })).data;
}

/**
 * Đặt hàng với `Idempotency-Key` do form giữ (gửi lại sau lỗi mạng → cùng đơn). Thành công: nhớ token xem đơn, bỏ
 * cookie giỏ (giỏ đã đóng).
 */
export async function placeOrder(
  input: CheckoutInput,
  idempotencyKey: string,
): Promise<{ order: PlacedOrder; droppedVouchers: { code: string; reason: string }[] } | null> {
  const cart = await cartApi();
  if (!cart) return null;
  const result = unwrap(
    await cart.api.POST("/checkout/{cart}/orders", {
      params: { path: { cart: cart.ref.id }, header: { "Idempotency-Key": idempotencyKey } },
      body: input,
    }),
  );
  await rememberOrder(result.data.id, result.data.access_token, result.data.payment?.id ?? null);
  await forgetCart();
  return { order: result.data, droppedVouchers: result.meta.dropped_vouchers };
}

/** Đơn đã đặt trên trình duyệt này (token trong cookie); không có quyền → null. */
export async function getOrder(id: string): Promise<{ order: Order; payment: Payment | null } | null> {
  const access = (await orderAccess())[id];
  if (!access) return null;
  const api = storefrontApi({ orderToken: access.t, client: clientOf(await headers()) });
  const order = unwrap(await api.GET("/orders/{order}", { params: { path: { order: id } } })).data;
  // GAP-G21: GET /orders/{order} không có khoản thanh toán hiện hành (Blade đọc `Payments::latestForOrder`).
  const payment = access.p ? unwrap(await api.GET("/payments/{payment}", { params: { path: { payment: access.p } } })).data : null;
  return { order, payment };
}

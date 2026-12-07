import "server-only";

import { cookies, headers } from "next/headers";
import { cache } from "react";
import { cartApi, forgetCart } from "./cart";
import { VaniApiError } from "./errors";
import { customerToken } from "./session";
import { cached, clientOf, storefrontApi, unwrap, type RequestContext } from "./client";
import type { components, paths } from "./generated/storefront";

export type CheckoutInput = components["schemas"]["CheckoutInput"];
export type Quote = paths["/checkout/{cart}/quote"]["post"]["responses"]["200"]["content"]["application/json"]["data"];
export type PlacedOrder = paths["/checkout/{cart}/orders"]["post"]["responses"]["201"]["content"]["application/json"]["data"];
export type Order = paths["/orders/{order}"]["get"]["responses"]["200"]["content"]["application/json"]["data"];
export type Payment = NonNullable<Order["payment"]>;
export type Division = { code: string; name: string };

const ORDERS_COOKIE = "vs_orders";
const ORDERS_KEPT = 10;

/** Đơn khách vãng lai đã đặt trên trình duyệt này: id → token xem đơn. */
type OrderAccess = Record<string, { t: string }>;

async function orderAccess(): Promise<OrderAccess> {
  try {
    const value: unknown = JSON.parse((await cookies()).get(ORDERS_COOKIE)?.value ?? "{}");
    return value && typeof value === "object" ? (value as OrderAccess) : {};
  } catch {
    return {};
  }
}

async function rememberOrder(id: string, token: string): Promise<void> {
  const access = await orderAccess();
  const next = Object.fromEntries(
    [[id, { t: token }] as const, ...Object.entries(access).filter(([key]) => key !== id)].slice(0, ORDERS_KEPT),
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

export async function getWards(province: string, client: NonNullable<RequestContext["client"]>): Promise<Division[]> {
  return unwrap(
    await storefrontApi({ client }).GET("/address/provinces/{province}/wards", {
      params: { path: { province } },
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
  await rememberOrder(result.data.id, result.data.access_token);
  await forgetCart();
  return { order: result.data, droppedVouchers: result.meta.dropped_vouchers };
}

/**
 * Client cho `/orders/{id}*`: token xem đơn trong cookie (đơn đặt trên trình duyệt này), không có thì Bearer của khách
 * đăng nhập là chủ đơn (G38, Core 0.5.165). Không có cả hai → null.
 */
export async function orderApi(id: string) {
  const access = (await orderAccess())[id];
  const customer = access ? null : await customerToken();
  if (!access && !customer) return null;
  return storefrontApi({ orderToken: access?.t ?? null, customerToken: customer, client: clientOf(await headers()) });
}

/** Đơn của trình duyệt này hoặc của khách đăng nhập; không có quyền → null. Đơn có `payment` mới nhất (Core 0.5.157). */
export async function getOrder(id: string): Promise<Order | null> {
  const api = await orderApi(id);
  if (!api) return null;
  try {
    return unwrap(await api.GET("/orders/{order}", { params: { path: { order: id } } })).data;
  } catch (error) {
    if (error instanceof VaniApiError && error.status === 404) return null;
    throw error;
  }
}

/**
 * Thanh toán lại đơn online chưa trả, còn hạn (`payment.retryable`). Không đổi cổng: giống trang Blade. Không có quyền
 * xem đơn → null.
 */
export async function retryPayment(id: string): Promise<Payment | null> {
  const api = await orderApi(id);
  if (!api) return null;
  return unwrap(await api.POST("/orders/{order}/payment/retry", { params: { path: { order: id } }, body: {} })).data;
}

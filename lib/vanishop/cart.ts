import "server-only";

import { getT } from "lib/i18n/server";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { clientOf, storefrontApi, unwrap } from "./client";
import { VaniApiError } from "./errors";
import { currentMarket, getShipTo } from "./market";
import { customerToken } from "./session";
import type { paths } from "./generated/storefront";

export type Cart = paths["/carts/{cart}"]["get"]["responses"]["200"]["content"]["application/json"]["data"];
export type CartLine = Cart["lines"][number];

const CART_COOKIE = "vs_cart";
const CART_MAX_AGE = 60 * 60 * 24 * 30;

/** `token` = token giỏ vãng lai; null = giỏ của khách đăng nhập (nhận diện bằng Bearer). */
type CartRef = { id: string; token: string | null };

/** Giỏ vãng lai: id (ULID) + token (ADR-022) trong cookie httpOnly — trình duyệt không thấy token. */
export async function guestCartRef(): Promise<{ id: string; token: string } | null> {
  const raw = (await cookies()).get(CART_COOKIE)?.value;
  const [id, token] = raw?.split(".") ?? [];
  return id && token && /^[0-9A-Z]{26}$/.test(id) ? { id, token } : null;
}

async function api(token?: string | null) {
  return storefrontApi({
    cartToken: token,
    customerToken: await customerToken(),
    client: clientOf(await headers()),
    market: await currentMarket(),
  });
}

/** Giỏ đang mở của khách đăng nhập (`GET /me/cart`, VaniShop tạo khi chưa có). Token hết hạn/thu hồi → null. */
const customerCart = cache(async (): Promise<Cart | null> => {
  if (!(await customerToken())) return null;
  try {
    return unwrap(await (await api()).GET("/me/cart")).data;
  } catch (error) {
    if (error instanceof VaniApiError && error.status === 401) return null;
    throw error;
  }
});

async function cartRef(): Promise<CartRef | null> {
  const mine = await customerCart();
  return mine ? { id: mine.id, token: null } : guestCartRef();
}

/** Giỏ hiện tại khi đọc trang (RSC). Giỏ mất/hết hạn → null; cookie cũ được thay ở lần ghi kế tiếp. */
export const getCart = cache(async (): Promise<Cart | null> => {
  const mine = await customerCart();
  if (mine) return mine;
  const ref = await guestCartRef();
  if (!ref) return null;
  try {
    const client = await api(ref.token);
    const params = { path: { cart: ref.id } };
    const cart = unwrap(await client.GET("/carts/{cart}", { params })).data;
    // Khách đổi "Giao đến" sang nước dùng tiền tệ khác: tính lại cả giỏ (ADR-061 §4). Giỏ của tài khoản thì `GET /me/cart`
    // tự đổi theo `X-Vani-Market`.
    const { current } = await getShipTo();
    if (!current || cart.subtotal.currency === current.currency) return cart;
    unwrap(await client.PUT("/carts/{cart}/market", { params, body: { country: current.country } }));
    return unwrap(await client.GET("/carts/{cart}", { params })).data;
  } catch (error) {
    if (error instanceof VaniApiError && (error.status === 404 || error.status === 403)) return null;
    throw error;
  }
});

/** Giỏ để ghi (server action): khách đăng nhập dùng giỏ của tài khoản; vãng lai có thì dùng, không thì tạo mới và ghi cookie. */
async function writableCart(): Promise<CartRef> {
  const ref = await cartRef();
  if (ref && (ref.token === null || (await getCart()) !== null)) return ref;
  const created = unwrap(await (await api()).POST("/carts", {}));
  const next = { id: created.data.id, token: created.meta.token };
  (await cookies()).set(CART_COOKIE, `${next.id}.${next.token}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CART_MAX_AGE,
  });
  return next;
}

/** Giỏ đã đóng sau khi đặt hàng: bỏ cookie để lần thêm sau tạo giỏ mới. */
export async function forgetCart(): Promise<void> {
  (await cookies()).delete(CART_COOKIE);
}

export async function currentCartRef(): Promise<CartRef | null> {
  return cartRef();
}

export async function addLine(variantId: number, quantity: number, buyNow = false): Promise<Cart> {
  const ref = await writableCart();
  return unwrap(
    await (
      await api(ref.token)
    ).POST("/carts/{cart}/lines", {
      params: { path: { cart: ref.id } },
      body: { variant_id: variantId, quantity, buy_now: buyNow || null },
    }),
  ).data;
}

/** Thêm cả bộ (combo): tất cả hoặc không món nào — `items[]` của VaniShop 0.5.169 (G39). */
export async function addLines(items: { variant_id: number; quantity: number }[]): Promise<Cart> {
  const ref = await writableCart();
  return unwrap(await (await api(ref.token)).POST("/carts/{cart}/lines", { params: { path: { cart: ref.id } }, body: { items } })).data;
}

export async function setLineQuantity(lineId: number, quantity: number): Promise<Cart> {
  const ref = await requireCart();
  return unwrap(
    await (
      await api(ref.token)
    ).PATCH("/carts/{cart}/lines/{line}", {
      params: { path: { cart: ref.id, line: lineId } },
      body: { quantity },
    }),
  ).data;
}

export async function removeLine(lineId: number): Promise<Cart> {
  const ref = await requireCart();
  return unwrap(await (await api(ref.token)).DELETE("/carts/{cart}/lines/{line}", { params: { path: { cart: ref.id, line: lineId } } }))
    .data;
}

export async function selectLines(lineIds: number[], mode: "only" | "select" | "deselect"): Promise<Cart> {
  const ref = await requireCart();
  return unwrap(
    await (
      await api(ref.token)
    ).PUT("/carts/{cart}/selection", {
      params: { path: { cart: ref.id } },
      body: { mode, line_ids: lineIds },
    }),
  ).data;
}

export type RejectedVoucher = { code: string; reason: string };

export async function setVouchers(codes: string[]): Promise<{ cart: Cart; rejected: RejectedVoucher[] }> {
  const ref = await requireCart();
  const result = unwrap(
    await (
      await api(ref.token)
    ).PUT("/carts/{cart}/vouchers", {
      params: { path: { cart: ref.id } },
      body: { voucher_codes: codes },
    }),
  );
  return { cart: result.data, rejected: result.meta.rejected_vouchers };
}

async function requireCart(): Promise<CartRef> {
  const ref = await cartRef();
  if (!ref) throw new VaniApiError(404, "cart.not_found", (await getT())("Giỏ hàng không còn."));
  return ref;
}

/** Client API đã gắn token giỏ — cho checkout (quote, đặt hàng). */
export async function cartApi(): Promise<{ ref: CartRef; api: Awaited<ReturnType<typeof api>> } | null> {
  const ref = await cartRef();
  return ref ? { ref, api: await api(ref.token) } : null;
}

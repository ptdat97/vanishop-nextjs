import "server-only";

import { headers } from "next/headers";
import { clientOf, pluginApi, unwrap } from "./client";
import { VaniApiError } from "./errors";
import type { paths } from "./generated/plugins/Wishlist";
import { currentMarket } from "./market";
import { customerToken } from "./session";

/** Plugin `vani.wishlist`: danh sách yêu thích của khách đăng nhập (trang `/tai-khoan/yeu-thich`, nút tim ở trang sản phẩm). */
export const WISHLIST_PLUGIN = "vani.wishlist";

export type WishlistItem = paths["/items"]["get"]["responses"]["200"]["content"]["application/json"]["data"][number];

async function api() {
  const token = await customerToken();
  if (!token) return null;
  return pluginApi<paths>("/x/vani-wishlist", { customerToken: token, client: clientOf(await headers()), market: await currentMarket() });
}

/** Chưa đăng nhập / token hết hạn → null. */
async function signedIn<T>(call: (client: NonNullable<Awaited<ReturnType<typeof api>>>) => Promise<T>): Promise<T | null> {
  const client = await api();
  if (!client) return null;
  try {
    return await call(client);
  } catch (error) {
    if (error instanceof VaniApiError && error.status === 401) return null;
    throw error;
  }
}

export async function getWishlist(): Promise<WishlistItem[] | null> {
  return signedIn(async (client) => unwrap(await client.GET("/items")).data);
}

export async function wishlistIds(): Promise<number[] | null> {
  return signedIn(async (client) => unwrap(await client.GET("/ids")).data.ids);
}

/** Thêm/bỏ; trả danh sách id sau khi đổi (null khi chưa đăng nhập). */
export async function setWishlisted(productId: number, wanted: boolean): Promise<number[] | null> {
  return signedIn(async (client) =>
    wanted
      ? unwrap(await client.POST("/items", { body: { product_id: productId } })).data.ids
      : unwrap(await client.DELETE("/items/{product}", { params: { path: { product: productId } } })).data.ids,
  );
}

/** Gộp danh sách vãng lai (localStorage) vào tài khoản sau khi đăng nhập; trả danh sách mới (null khi chưa đăng nhập). */
export async function mergeWishlist(productIds: number[]): Promise<number[] | null> {
  return signedIn(async (client) => unwrap(await client.POST("/items/merge", { body: { product_ids: productIds } })).data.ids);
}

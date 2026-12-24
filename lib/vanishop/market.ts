import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";
import { cached, storefrontApi, unwrap } from "./client";
import type { paths } from "./generated/storefront";

/**
 * Thị trường và "Giao đến" (ADR-061 §2): khách chọn nước, nước quyết định tiền tệ của giá, tìm kiếm và giỏ. Lựa chọn nằm
 * trong cookie cùng tên với Blade; Next gửi mã thị trường qua `X-Vani-Market`. Không đoán theo IP.
 */
const SHIP_TO_COOKIE = "vani_ship_to";
const SHIP_TO_MAX_AGE = 60 * 60 * 24 * 365;

type Market = paths["/store"]["get"]["responses"]["200"]["content"]["application/json"]["data"]["market"];
export type ShipToOption = Market["options"][number];
export type ShipTo = {
  /** Các nước cửa hàng đang giao tới. */
  options: ShipToOption[];
  /** Nước đang chọn; chưa chọn (hoặc nước đã ngừng giao) → nước đầu của thị trường mặc định. */
  current: ShipToOption | null;
};

/** Danh sách nước không phụ thuộc thị trường đang xem nên đọc không kèm `X-Vani-Market`. */
const loadMarket = async (): Promise<Market> => unwrap(await storefrontApi().GET("/store", { fetch: cached(["store"]) })).data.market;

/** Nước ứng với giá trị cookie. */
export function pickShipTo(market: Market, country: string | undefined): ShipToOption | null {
  return (
    market.options.find((option) => option.country === country) ??
    market.options.find((option) => option.market === market.current) ??
    market.options[0] ??
    null
  );
}

export const getShipTo = cache(async (): Promise<ShipTo> => {
  // Đọc cookie trước: trang luôn dựng theo request, kể cả khi thị trường thứ hai được bật sau lúc build.
  const country = (await cookies()).get(SHIP_TO_COOKIE)?.value;
  const market = await loadMarket();
  return { options: market.options, current: pickShipTo(market, country) };
});

/** Mã thị trường gửi kèm request; cửa hàng một thị trường → undefined (không gửi, dùng chung bản cache). */
export async function currentMarket(): Promise<string | undefined> {
  const { options, current } = await getShipTo();
  return options.length > 1 ? current?.market : undefined;
}

/** Ghi lựa chọn "Giao đến" (server action). Nước cửa hàng không giao tới → false, giữ lựa chọn cũ. */
export async function chooseShipTo(country: string): Promise<boolean> {
  if (!(await loadMarket()).options.some((option) => option.country === country)) return false;
  (await cookies()).set(SHIP_TO_COOKIE, country, {
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SHIP_TO_MAX_AGE,
  });
  return true;
}

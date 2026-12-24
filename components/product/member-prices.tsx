"use client";

import { useHref } from "lib/i18n/client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { PriceRange } from "./price";

type Money = { amount: number; currency: string; formatted: string };
type Range = { min: Money; max: Money; compare_at: Money | null; discount_percent: number | null; price_list_codes?: string[] };

/** Cùng dạng `data` của `GET /me/prices` (qua BFF `/api/account/prices`). */
export type MemberPriceData = { group: string | null; prices: Record<string, Money>; products: Record<string, Range> };

/** Hỏi giá thành viên một lần cho các id (không hỏi khi không có id). null khi chưa đăng nhập hoặc đang tải. */
export function useMemberPrices(variantIds: number[], productIds: number[]): MemberPriceData | null {
  const key = `v=${variantIds.join(",")}&p=${productIds.join(",")}`;
  const empty = variantIds.length === 0 && productIds.length === 0;
  const href = useHref();
  const [data, setData] = useState<MemberPriceData | null>(null);
  useEffect(() => {
    if (empty) return;
    let alive = true;
    fetch(href(`/api/account/prices?${key}`), { cache: "no-store" })
      .then((response) => (response.ok ? (response.json() as Promise<{ data: MemberPriceData | null }>) : { data: null }))
      .then((body) => alive && setData(body.data))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [key, empty, href]);
  return data;
}

const MemberPricesContext = createContext<MemberPriceData | null>(null);

/** Lưới sản phẩm: một lần hỏi cho mọi thẻ đang ẩn giá (cửa hàng chỉ hiện giá cho thành viên). */
export function MemberPricesProvider({ productIds, children }: { productIds: number[]; children: ReactNode }) {
  const data = useMemberPrices([], productIds);
  return <MemberPricesContext.Provider value={data}>{children}</MemberPricesContext.Provider>;
}

/** Giá của thẻ đang ẩn giá: khoảng giá thành viên khi khách đã đăng nhập, còn lại nhắc đăng nhập. */
export function HiddenCardPrice({ productId }: { productId: number }) {
  const range = useContext(MemberPricesContext)?.products[String(productId)];
  return range ? <PriceRange price={range} /> : <PriceRange price={null} hidden />;
}

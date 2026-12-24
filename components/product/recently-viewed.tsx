"use client";

import { useHref, useT } from "lib/i18n/client";
import { parseRecent, pushRecent, RECENT_KEY } from "lib/catalog/recently-viewed";
import type { ProductCard } from "lib/vanishop/catalog";
import { useEffect, useState } from "react";
import { ProductGrid } from "./product-card";

/** Trang sản phẩm: ghi sản phẩm đang xem vào lịch sử rồi hiện các sản phẩm xem trước đó. */
export function RecentlyViewed({ productId }: { productId: number }) {
  const [ids, setIds] = useState<number[]>([]);
  useEffect(() => {
    const previous = parseRecent(localStorage.getItem(RECENT_KEY));
    localStorage.setItem(RECENT_KEY, JSON.stringify(pushRecent(previous, productId)));
    setIds(previous.filter((id) => id !== productId).slice(0, 6));
  }, [productId]);
  return <RecentProducts ids={ids} />;
}

/** Trang giỏ (`recent_on_cart`): bỏ sản phẩm đã có trong giỏ, tối đa `limit` (`recent_on_cart_limit`). */
export function RecentlyViewedOnCart({ limit, exclude }: { limit: number; exclude: string[] }) {
  const [ids, setIds] = useState<number[]>([]);
  useEffect(() => setIds(parseRecent(localStorage.getItem(RECENT_KEY))), []);
  return <RecentProducts ids={ids} limit={limit} exclude={exclude} />;
}

/** "Đã xem gần đây"; chỉ dựng khi plugin `vani.recently-viewed` đang bật (trang kiểm `store.plugins`). */
function RecentProducts({ ids, limit, exclude = [] }: { ids: number[]; limit?: number; exclude?: string[] }) {
  const href = useHref();
  const t = useT();
  const [products, setProducts] = useState<ProductCard[]>([]);
  const query = ids.join(",");

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    fetch(href(`/api/products/cards?ids=${query}`), { signal: controller.signal })
      .then((r) => r.json() as Promise<{ data: ProductCard[] }>)
      .then((body) => setProducts(body.data ?? []))
      .catch(() => undefined);
    return () => controller.abort();
  }, [query, href]);

  const shown = products.filter((product) => !exclude.includes(product.slug)).slice(0, limit);
  if (shown.length === 0) return null;
  return (
    <section className="mt-12" data-plugin="vani.recently-viewed">
      <h2 className="mb-4 text-lg font-semibold">{t("Đã xem gần đây")}</h2>
      <ProductGrid products={shown} />
    </section>
  );
}

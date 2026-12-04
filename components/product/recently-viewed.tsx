"use client";

import { parseRecent, pushRecent, RECENT_KEY } from "lib/catalog/recently-viewed";
import type { ProductCard } from "lib/vanishop/catalog";
import { useEffect, useState } from "react";
import { ProductGrid } from "./product-card";

/**
 * "Đã xem gần đây" ở trang sản phẩm. GAP-G19: storefront ngoài không biết plugin `vani.recently-viewed` có đang bật
 * (và cài đặt của nó) nên luôn hiện.
 */
export function RecentlyViewed({ productId }: { productId: number }) {
  const [products, setProducts] = useState<ProductCard[]>([]);

  useEffect(() => {
    const previous = parseRecent(localStorage.getItem(RECENT_KEY));
    localStorage.setItem(RECENT_KEY, JSON.stringify(pushRecent(previous, productId)));
    const others = previous.filter((id) => id !== productId).slice(0, 6);
    if (others.length === 0) return;
    const controller = new AbortController();
    fetch(`/api/products/cards?ids=${others.join(",")}`, { signal: controller.signal })
      .then((r) => r.json() as Promise<{ data: ProductCard[] }>)
      .then((body) => setProducts(body.data ?? []))
      .catch(() => undefined);
    return () => controller.abort();
  }, [productId]);

  if (products.length === 0) return null;
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-lg font-semibold">Đã xem gần đây</h2>
      <ProductGrid products={products} />
    </section>
  );
}

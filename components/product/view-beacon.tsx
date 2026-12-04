"use client";

import { useEffect } from "react";

/** Ghi lượt xem qua BFF (`POST /api/product-views` → `POST /products/views`). Không chặn hiển thị, lỗi bỏ qua. */
export function ViewBeacon({ productId }: { productId: number }) {
  useEffect(() => {
    const body = new FormData();
    body.set("product_id", String(productId));
    if (!navigator.sendBeacon?.("/api/product-views", body)) {
      void fetch("/api/product-views", { method: "POST", body, keepalive: true }).catch(() => undefined);
    }
  }, [productId]);
  return null;
}

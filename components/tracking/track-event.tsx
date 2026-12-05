"use client";

import { useEffect } from "react";

type Queue = { push: (entry: [string, unknown]) => void };

/**
 * Đẩy một sự kiện đo lường vào `window.vaniTrackingQueue` của `tracking.js` (G41) khi trang hiện: script chưa tải thì
 * sự kiện chờ trong mảng, script gửi khi khách đã đồng ý cookie. Dữ liệu do VaniShop dựng (`extensions`), không tự tính.
 */
export function TrackEvent({ name, data }: { name: string; data: unknown }) {
  const payload = JSON.stringify(data ?? null);
  useEffect(() => {
    if (payload === "null") return;
    const target = window as unknown as { vaniTrackingQueue?: Queue | [string, unknown][] };
    (target.vaniTrackingQueue ??= []).push([name, JSON.parse(payload) as unknown]);
  }, [name, payload]);
  return null;
}

/** Phát `vani:cart-updated` như theme Blade — `tracking.js` dựng `add_to_cart`/`remove_from_cart` từ chi tiết này. */
export function emitCartUpdated(detail: {
  action: "add" | "remove";
  variant_id: number;
  sku: string | null;
  name: string;
  quantity: number;
  unit_amount: number;
  currency: string;
}) {
  document.dispatchEvent(new CustomEvent("vani:cart-updated", { detail }));
}

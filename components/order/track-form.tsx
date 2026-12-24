"use client";

import { useLocale, useT } from "lib/i18n/client";
import { storeDateTime } from "lib/catalog/date";
import { trackOrderAction, type TrackResult } from "app/actions/orders";
import { useActionState } from "react";
import type { Order } from "lib/vanishop/checkout";

/**
 * Form tra cứu đơn (số đơn + SĐT). Kết quả là đơn đã che thông tin (`GET /orders/track`); phần hiển thị dựng ở
 * client từ dữ liệu trả về (không có thao tác — không có token đơn).
 */
export function TrackForm() {
  const t = useT();
  const [result, dispatch, pending] = useActionState<TrackResult | null, FormData>(trackOrderAction, null);
  return (
    <div className="grid gap-6">
      <form action={dispatch} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end" aria-busy={pending}>
        <label className="grid gap-1 text-sm">
          {t("Số đơn")}
          <input name="number" required maxLength={32} autoComplete="off" className="rounded border px-3 py-2" />
        </label>
        <label className="grid gap-1 text-sm">
          {t("Số điện thoại đặt hàng")}
          <input name="phone" type="tel" required maxLength={20} autoComplete="tel" className="rounded border px-3 py-2" />
        </label>
        <button type="submit" disabled={pending} className="rounded-full bg-black px-6 py-2.5 text-sm text-white disabled:opacity-50">
          {pending ? t("Đang tìm…") : t("Tra cứu")}
        </button>
      </form>
      {result && !result.ok ? (
        <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {Object.values(result.fields)[0] ?? result.message}
        </p>
      ) : null}
      {result?.ok ? <TrackedOrder order={result.order} /> : null}
    </div>
  );
}

function TrackedOrder({ order }: { order: Order }) {
  const locale = useLocale();
  const t = useT();
  return (
    <section className="grid gap-3 rounded border p-4 text-sm" aria-label={t("Đơn {number}", { number: order.number })}>
      <h2 className="text-lg font-semibold">{t("Đơn {number}", { number: order.number })}</h2>
      <p className="text-neutral-600">
        {order.status.label} · {order.payment_method} · {storeDateTime(order.placed_at, locale)}
      </p>
      <ul className="divide-y border-y">
        {order.lines.map((line) => (
          <li key={line.id} className="flex justify-between gap-4 py-2">
            <span>
              {line.name} {line.variant_label ? <span className="text-neutral-500">({line.variant_label})</span> : null} × {line.quantity}
            </span>
            <span>{line.total?.formatted}</span>
          </li>
        ))}
      </ul>
      <p className="text-right font-semibold">
        {t("Tổng")} {order.total?.formatted}
      </p>
      {order.shipments.map((shipment) => (
        <div key={`${shipment.carrier}:${shipment.tracking_number}`} className="grid gap-1">
          <p>
            {t("Vận chuyển:")} {shipment.carrier}
            {shipment.tracking_number ? t(" · mã {tracking_number}", { tracking_number: shipment.tracking_number }) : null}
          </p>
          <ol className="text-neutral-600">
            {(shipment.events ?? []).map((event) => (
              <li key={`${event.at}:${event.status}`}>
                {storeDateTime(event.at, locale)} — {event.description ?? event.status}
              </li>
            ))}
          </ol>
        </div>
      ))}
      <p className="text-neutral-500">
        {t("Thông tin người nhận được ẩn bớt. Để huỷ hoặc đổi/trả, mở đơn từ trình duyệt đã đặt hoặc đăng nhập.")}
      </p>
    </section>
  );
}

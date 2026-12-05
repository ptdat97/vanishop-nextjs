import type { Order } from "lib/vanishop/checkout";

/** Dòng hàng, tổng tiền và địa chỉ giao của một đơn (`order.v1`) — trang đơn khách vãng lai và trang tài khoản. */
export function OrderSummary({ order }: { order: Order }) {
  return (
    <>
      <ul className="divide-y border-y text-sm">
        {order.lines.map((line) => (
          <li key={line.id} className="flex justify-between gap-4 py-3">
            <span>
              {line.name} {line.variant_label ? <span className="text-neutral-500">({line.variant_label})</span> : null} × {line.quantity}
            </span>
            <span>{line.total?.formatted}</span>
          </li>
        ))}
      </ul>
      <dl className="grid grid-cols-2 gap-1 text-sm">
        <dt>Tạm tính</dt>
        <dd className="text-right">{order.subtotal?.formatted}</dd>
        {order.adjustments.map((a) => (
          <div key={`${a.type}:${a.code}`} className="contents">
            <dt>{a.label}</dt>
            <dd className="text-right">{a.amount?.formatted}</dd>
          </div>
        ))}
        <dt>Phí giao</dt>
        <dd className="text-right">{order.shipping_fee?.formatted}</dd>
        <dt className="font-semibold">Tổng</dt>
        <dd className="text-right font-semibold">{order.total?.formatted}</dd>
      </dl>
      <section className="text-sm">
        <h2 className="mb-1 font-semibold">Giao đến</h2>
        <p>
          {order.shipping_address.street_line}, {order.shipping_address.ward_name}, {order.shipping_address.province_name}
        </p>
      </section>
    </>
  );
}

import { orderAddressLine } from "lib/catalog/address";
import type { Order } from "lib/vanishop/checkout";
import { LineComponents } from "./line-components";

/** Dòng hàng, tổng tiền và địa chỉ giao của một đơn (`order.v1`) — trang đơn khách vãng lai và trang tài khoản. */
export function OrderSummary({ order }: { order: Order }) {
  return (
    <>
      <ul className="divide-y border-y text-sm">
        {order.lines.map((line) => (
          <li key={line.id} className="flex justify-between gap-4 py-3">
            <span>
              {line.name} {line.variant_label ? <span className="text-neutral-500">({line.variant_label})</span> : null} × {line.quantity}
              <LineComponents items={line.components} />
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
      {order.import_duties_excluded ? <ImportDuties /> : null}
      <section className="text-sm">
        <h2 className="mb-1 font-semibold">Giao đến</h2>
        <p>{orderAddressLine(order.shipping_address, "vi")}</p>
      </section>
    </>
  );
}

/** Đơn giao ra nước ngoài (`import_duties_excluded`, ADR-061 §8): khách phải thấy câu này trước khi đặt. */
export function ImportDuties() {
  return (
    <p className="text-xs text-neutral-600" data-import-duties>
      Tổng tiền chưa gồm thuế nhập khẩu, thuế nội địa và phí hải quan tại nước nhận. Người nhận trả các khoản này.
    </p>
  );
}

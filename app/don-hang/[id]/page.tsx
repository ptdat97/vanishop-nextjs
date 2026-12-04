import { PaymentAction } from "components/checkout/payment-action";
import { getOrder } from "lib/vanishop/checkout";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

/** Theo cookie của khách: không bao giờ dựng sẵn hay cache. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Đơn hàng", robots: { index: false } };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ moi?: string }> };

/** Đơn vừa đặt / đã đặt trên trình duyệt này (token xem đơn trong cookie httpOnly). */
export default async function OrderPage({ params, searchParams }: Props) {
  const { id } = await params;
  if (!/^[0-9A-Z]{26}$/.test(id)) notFound();
  const found = await getOrder(id);
  if (!found) notFound();
  const { order, payment } = found;
  const justPlaced = (await searchParams).moi === "1";

  return (
    <div className="mx-auto grid max-w-screen-md gap-6 px-4 py-8">
      {justPlaced ? (
        <p role="status" className="rounded bg-emerald-50 px-4 py-3 text-emerald-800">
          Đặt hàng thành công. Mã đơn của bạn là <strong>{order.number}</strong>.
        </p>
      ) : null}
      <h1 className="text-2xl font-semibold">Đơn {order.number}</h1>
      <p className="text-sm text-neutral-600">
        {order.status.label} · {order.payment_method}
      </p>
      {payment ? <PaymentAction payment={payment} orderNumber={order.number} /> : null}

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
    </div>
  );
}

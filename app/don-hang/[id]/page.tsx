import { PaymentAction } from "components/checkout/payment-action";
import { OrderSummary } from "components/order/order-summary";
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
  const order = await getOrder(id);
  if (!order) notFound();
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
      {order.payment ? <PaymentAction payment={order.payment} orderNumber={order.number} /> : null}

      <OrderSummary order={order} />
    </div>
  );
}

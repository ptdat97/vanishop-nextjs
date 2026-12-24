import type { MessageKey } from "lib/i18n/translate";
import { getT } from "lib/i18n/server";
import { PaymentAction } from "components/checkout/payment-action";
import { AfterSale } from "components/order/after-sale";
import { OrderSummary } from "components/order/order-summary";
import { TrackEvent } from "components/tracking/track-event";
import { trackingOf } from "lib/catalog/tracking-data";
import { getOrder } from "lib/vanishop/checkout";
import { getReturnForm } from "lib/vanishop/orders";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

/** Theo cookie của khách: không bao giờ dựng sẵn hay cache. */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Đơn hàng|một đơn"), robots: { index: false } };
}

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ moi?: string; "thanh-toan"?: string }> };

/** Kết quả cổng báo khi trả khách về (G1): chỉ là thông báo — trạng thái thật theo `order.payment` (callback/IPN). */
const PAYMENT_RETURN: Record<string, { ok: boolean; text: MessageKey }> = {
  paid: { ok: true, text: "Thanh toán thành công. Cảm ơn bạn!" },
  pending: { ok: true, text: "Đang chờ cổng thanh toán xác nhận. Trạng thái đơn sẽ cập nhật trong giây lát." },
  failed: { ok: false, text: "Thanh toán chưa thành công. Bạn có thể thanh toán lại bên dưới." },
};

/** Đơn đặt trên trình duyệt này (token xem đơn trong cookie httpOnly) hoặc của khách đăng nhập (G38); sau bán (N4). */
export default async function OrderPage({ params, searchParams }: Props) {
  const t = await getT();
  const { id } = await params;
  if (!/^[0-9A-Z]{26}$/.test(id)) notFound();
  const order = await getOrder(id);
  if (!order) notFound();
  const query = await searchParams;
  const justPlaced = query.moi === "1";
  const returned = PAYMENT_RETURN[query["thanh-toan"] ?? ""];

  return (
    <div className="mx-auto grid max-w-screen-md gap-6 px-4 py-8">
      {justPlaced ? (
        <p role="status" className="rounded bg-emerald-50 px-4 py-3 text-emerald-800">
          {t("Đặt hàng thành công. Mã đơn của bạn là {number}.", { number: order.number })}
        </p>
      ) : null}
      {returned ? (
        <p
          role={returned.ok ? "status" : "alert"}
          className={`rounded px-4 py-3 ${returned.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}
        >
          {t(returned.text)}
        </p>
      ) : null}
      <h1 className="text-2xl font-semibold">{t("Đơn {number}", { number: order.number })}</h1>
      <p className="text-sm text-neutral-600">
        {order.status.label} · {order.payment_method}
      </p>
      {order.payment ? <PaymentAction payment={order.payment} orderNumber={order.number} /> : null}

      <OrderSummary order={order} />
      <TrackEvent name="purchase" data={trackingOf("order", order)?.purchase} />
      <AfterSale order={order} returnForm={await getReturnForm(order.id)} />
    </div>
  );
}

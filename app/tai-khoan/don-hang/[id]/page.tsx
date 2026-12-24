import { getLocale, getT } from "lib/i18n/server";
import { storeDateTime } from "lib/catalog/date";
import { AccountNav } from "components/account/nav";
import { PaymentAction } from "components/checkout/payment-action";
import { AfterSale } from "components/order/after-sale";
import { OrderSummary } from "components/order/order-summary";
import { getAccountOrder, requireMe } from "lib/vanishop/account";
import { getReturnForm } from "lib/vanishop/orders";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Đơn hàng|một đơn") };
}

type Props = { params: Promise<{ id: string }> };

/** Đơn của khách đăng nhập (`GET /me/orders/{id}`); sau bán qua `/orders/{id}*` bằng Bearer chủ đơn (G38). */
export default async function AccountOrderPage({ params }: Props) {
  const t = await getT();
  const { id } = await params;
  await requireMe(`/tai-khoan/don-hang/${id}`);
  if (!/^[0-9A-Z]{26}$/.test(id)) notFound();
  const order = await getAccountOrder(id);
  if (!order) notFound();

  return (
    <>
      <AccountNav />
      <div className="grid gap-6">
        <h1 className="text-2xl font-semibold">{t("Đơn {number}", { number: order.number })}</h1>
        <p className="text-sm text-neutral-600">
          {order.status.label} · {order.payment_method}
          {order.placed_at ? ` · ${storeDateTime(order.placed_at, await getLocale())}` : null}
        </p>
        {order.payment ? <PaymentAction payment={order.payment} orderNumber={order.number} /> : null}
        <OrderSummary order={order} />
        <AfterSale order={order} returnForm={await getReturnForm(order.id)} />
      </div>
    </>
  );
}

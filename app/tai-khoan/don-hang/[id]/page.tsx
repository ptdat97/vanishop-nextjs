import { cancelOrderAction } from "app/actions/account";
import { ActionForm, FieldError } from "components/account/form";
import { AccountNav } from "components/account/nav";
import { PaymentAction } from "components/checkout/payment-action";
import { OrderSummary } from "components/order/order-summary";
import { CANCEL_REASONS, getAccountOrder, requireMe } from "lib/vanishop/account";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Đơn hàng" };

type Props = { params: Promise<{ id: string }> };

/** Đơn của khách đăng nhập (`GET /me/orders/{id}`); huỷ khi `can_cancel`. */
export default async function AccountOrderPage({ params }: Props) {
  const { id } = await params;
  await requireMe(`/tai-khoan/don-hang/${id}`);
  if (!/^[0-9A-Z]{26}$/.test(id)) notFound();
  const order = await getAccountOrder(id);
  if (!order) notFound();

  return (
    <>
      <AccountNav />
      <div className="grid gap-6">
        <h1 className="text-2xl font-semibold">Đơn {order.number}</h1>
        <p className="text-sm text-neutral-600">
          {order.status.label} · {order.payment_method}
          {order.placed_at ? ` · ${new Date(order.placed_at).toLocaleString("vi-VN")}` : null}
        </p>
        {order.payment ? <PaymentAction payment={order.payment} orderNumber={order.number} /> : null}
        <OrderSummary order={order} />
        {order.can_cancel ? (
          <section className="grid gap-3 rounded border p-4">
            <h2 className="font-semibold">Huỷ đơn</h2>
            <ActionForm action={cancelOrderAction} submit="Huỷ đơn">
              <input type="hidden" name="order" value={order.id} />
              <label className="grid gap-1 text-sm">
                Lý do
                <select name="reason_code" required className="rounded border px-3 py-2">
                  <option value="">Chọn lý do</option>
                  {Object.entries(CANCEL_REASONS).map(([code, label]) => (
                    <option key={code} value={code}>
                      {label}
                    </option>
                  ))}
                </select>
                <FieldError name="reason_code" />
              </label>
              <label className="grid gap-1 text-sm">
                Ghi chú (không bắt buộc)
                <textarea name="reason" maxLength={255} rows={2} className="rounded border px-3 py-2" />
              </label>
            </ActionForm>
          </section>
        ) : null}
      </div>
    </>
  );
}

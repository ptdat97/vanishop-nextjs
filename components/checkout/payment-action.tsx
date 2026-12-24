import { getLocale, getT } from "lib/i18n/server";
import { storeDateTime } from "lib/catalog/date";
import type { Payment } from "lib/vanishop/checkout";
import { PaymentRetry } from "./payment-retry";

/**
 * Việc khách cần làm để thanh toán (`payment.action`): none / qr / instructions / redirect; thanh toán lại khi
 * `retryable` và lần trước hỏng hoặc chưa khởi tạo được (như trang Blade).
 * `redirect`: khách sang cổng; cổng trả về endpoint Storefront API của VaniShop, VaniShop chuyển về `/don-hang/{id}?thanh-toan=…`
 * của storefront này (G1, Core 0.5.164).
 */
export async function PaymentAction({ payment, orderNumber }: { payment: Payment; orderNumber: string }) {
  const t = await getT();
  if (payment.status === "paid") {
    return <p className="rounded bg-emerald-50 px-4 py-2 text-sm text-emerald-800">{t("Đã nhận thanh toán.")}</p>;
  }
  const action = payment.action;
  if (payment.retryable && (payment.status === "failed" || !action)) {
    return <PaymentRetry orderId={payment.order.id} failed={payment.status === "failed"} error={payment.error ?? null} />;
  }
  if (!action || action.type === "none") return null;

  if (action.type === "redirect") {
    if (!action.url?.startsWith("https://")) return null;
    return (
      <section className="grid gap-3 rounded border p-4 text-sm">
        <h2 className="font-semibold">{t("Thanh toán {amount}", { amount: payment.amount?.formatted ?? "" })}</h2>
        <p className="text-neutral-600">
          {t("Bạn sẽ được chuyển sang trang của cổng thanh toán, xong sẽ quay lại đơn {number}.", { number: orderNumber })}
        </p>
        <a href={action.url} className="justify-self-start rounded-full bg-black px-6 py-2.5 text-white">
          {t("Đến cổng thanh toán")}
        </a>
      </section>
    );
  }

  return (
    <section className="grid gap-3 rounded border p-4 text-sm">
      <h2 className="font-semibold">{t("Thanh toán {amount}", { amount: payment.amount?.formatted ?? "" })}</h2>
      {action.type === "qr" && action.qr?.startsWith("https://") ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={action.qr} alt={t("Mã QR thanh toán đơn {orderNumber}", { orderNumber })} className="h-56 w-56" />
      ) : null}
      {action.instructions ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          {Object.entries(action.instructions).map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-neutral-500">{action.instruction_labels?.[label] ?? label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {payment.expires_at ? (
        <p className="text-neutral-500">{t("Hạn thanh toán: {date}", { date: storeDateTime(payment.expires_at, await getLocale()) })}</p>
      ) : null}
    </section>
  );
}

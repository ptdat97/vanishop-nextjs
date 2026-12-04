import type { Payment } from "lib/vanishop/checkout";

/**
 * Việc khách cần làm để thanh toán (`payment.action`): none / qr / instructions / redirect.
 * GAP-G1: `redirect` đưa khách sang cổng thanh toán, cổng trả khách về route Laravel (Blade) chứ không về storefront
 * này — chưa hỗ trợ, chờ Owner quyết.
 */
export function PaymentAction({ payment, orderNumber }: { payment: Payment; orderNumber: string }) {
  if (payment.status === "paid") {
    return <p className="rounded bg-emerald-50 px-4 py-2 text-sm text-emerald-800">Đã nhận thanh toán.</p>;
  }
  const action = payment.action;
  if (!action || action.type === "none") return null;

  if (action.type === "redirect") {
    return (
      <p role="alert" className="rounded border border-amber-300 bg-amber-50 p-4 text-sm" data-gap="G1">
        Phương thức này cần chuyển sang cổng thanh toán, storefront này chưa hỗ trợ (GAP-G1). Vui lòng liên hệ cửa hàng để thanh toán đơn{" "}
        {orderNumber}.
      </p>
    );
  }

  return (
    <section className="grid gap-3 rounded border p-4 text-sm">
      <h2 className="font-semibold">Thanh toán {formatAmount(payment.amount)}</h2>
      {action.type === "qr" && action.qr?.startsWith("https://") ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={action.qr} alt={`Mã QR thanh toán đơn ${orderNumber}`} className="h-56 w-56" />
      ) : null}
      {action.instructions ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          {Object.entries(action.instructions).map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-neutral-500">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {payment.expires_at ? (
        <p className="text-neutral-500">Hạn thanh toán: {new Date(payment.expires_at).toLocaleString("vi-VN")}</p>
      ) : null}
    </section>
  );
}

/** GAP-G22: `payment.amount` thiếu `formatted` (quy ước tiền của api.md §2) — tạm định dạng theo mã tiền tệ. */
function formatAmount(money: { amount: number; currency: string } | null | undefined): string {
  if (!money) return "";
  const digits =
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: money.currency }).resolvedOptions().maximumFractionDigits ?? 0;
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: money.currency }).format(money.amount / 10 ** digits);
}

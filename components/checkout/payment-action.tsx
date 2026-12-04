import type { Payment } from "lib/vanishop/checkout";
import { PaymentRetry } from "./payment-retry";

/** GAP-G24: API trả khoá hướng dẫn, nhãn chỉ có trong lang Blade (`storefront::payment.*`). Khoá lạ hiện nguyên. */
const INSTRUCTION_LABELS: Record<string, string> = {
  bank: "Ngân hàng",
  account_number: "Số tài khoản",
  account_name: "Chủ tài khoản",
  amount: "Số tiền",
  transfer_content: "Nội dung chuyển khoản",
};

/**
 * Việc khách cần làm để thanh toán (`payment.action`): none / qr / instructions / redirect; thanh toán lại khi
 * `retryable` và lần trước hỏng hoặc chưa khởi tạo được (như trang Blade).
 * GAP-G1: `redirect` đưa khách sang cổng thanh toán, cổng trả khách về route Laravel (Blade) chứ không về storefront
 * này — chưa hỗ trợ, chờ Owner quyết.
 */
export function PaymentAction({ payment, orderNumber }: { payment: Payment; orderNumber: string }) {
  if (payment.status === "paid") {
    return <p className="rounded bg-emerald-50 px-4 py-2 text-sm text-emerald-800">Đã nhận thanh toán.</p>;
  }
  const action = payment.action;
  if (payment.retryable && action?.type !== "redirect" && (payment.status === "failed" || !action)) {
    return <PaymentRetry orderId={payment.order.id} failed={payment.status === "failed"} error={payment.error ?? null} />;
  }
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
      <h2 className="font-semibold">Thanh toán {payment.amount?.formatted}</h2>
      {action.type === "qr" && action.qr?.startsWith("https://") ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={action.qr} alt={`Mã QR thanh toán đơn ${orderNumber}`} className="h-56 w-56" />
      ) : null}
      {action.instructions ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          {Object.entries(action.instructions).map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-neutral-500">{INSTRUCTION_LABELS[label] ?? label}</dt>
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

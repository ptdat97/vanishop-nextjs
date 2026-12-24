"use client";

import { useT } from "lib/i18n/client";
import { retryOrderPayment } from "app/actions/checkout";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

/** Nút thanh toán lại của trang đơn (`POST /orders/{order}/payment/retry` qua server action). */
export function PaymentRetry({ orderId, failed, error }: { orderId: string; failed: boolean; error: string | null }) {
  const t = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  return (
    <section className="grid gap-3 rounded border border-amber-300 bg-amber-50 p-4 text-sm" data-payment-retry>
      <p>{failed ? t("Thanh toán chưa thành công.") : t("Đơn đang chờ thanh toán.")}</p>
      {error ? <p className="text-red-700">{error}</p> : null}
      {message ? (
        <p role={message.ok ? "status" : "alert"} className={message.ok ? "text-emerald-800" : "text-red-700"}>
          {message.text}
        </p>
      ) : null}
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const result = await retryOrderPayment(orderId);
            setMessage({ ok: result.ok, text: result.message });
            if (result.ok) router.refresh();
          })
        }
        className="justify-self-start rounded bg-neutral-900 px-4 py-2 font-medium text-white disabled:opacity-50"
      >
        {failed ? t("Thử thanh toán lại") : t("Thanh toán ngay")}
      </button>
    </section>
  );
}

"use client";

import { useT } from "lib/i18n/client";
import { applyVouchers } from "app/actions/cart";
import { notifyCartChanged } from "lib/cart-events";
import type { Wallet } from "lib/vanishop/coupons";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

/**
 * Ví voucher (plugin `vani.coupon-code`): mã công khai + mã riêng, mỗi mã đã tính thử trên giỏ. Chọn mã = thêm vào
 * mã của giỏ (`PUT /carts/{id}/vouchers`); số giảm và lý do không dùng được đều từ API.
 */
export function VoucherWallet({ wallet, codes, onApplied }: { wallet: Wallet; codes: string[]; onApplied?: () => void }) {
  const t = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  if (!wallet.data.length) return null;

  const apply = (code: string) =>
    start(async () => {
      const result = await applyVouchers([...codes, code]);
      if (result.ok) {
        notifyCartChanged(result.itemCount);
        setMessage(result.rejected?.length ? result.rejected.map((r) => `${r.code}: ${r.reason}`).join("; ") : null);
        onApplied?.();
      } else {
        setMessage(result.message);
      }
      router.refresh();
    });

  return (
    <section className="grid gap-2 text-sm" aria-busy={pending} data-plugin="vani.coupon-code">
      <h2 className="font-semibold">{t("Mã giảm giá cho bạn")}</h2>
      <ul className="grid gap-2">
        {wallet.data.map((voucher) => (
          <li key={voucher.code} className={`grid gap-1 rounded border p-3 ${voucher.applicable ? "" : "opacity-60"}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium">
                  {voucher.title}
                  {wallet.meta.best === voucher.code ? (
                    <span className="ml-2 rounded bg-emerald-100 px-1.5 text-xs text-emerald-800">{t("Tốt nhất")}</span>
                  ) : null}
                  {voucher.personal ? <span className="ml-2 rounded bg-neutral-100 px-1.5 text-xs">{t("Của bạn")}</span> : null}
                </p>
                <p className="text-xs text-neutral-500">{voucher.code}</p>
              </div>
              {voucher.applied ? (
                <span className="text-xs text-emerald-700">{t("Đang dùng")}</span>
              ) : (
                <button
                  type="button"
                  disabled={!voucher.applicable || pending}
                  onClick={() => apply(voucher.code)}
                  className="rounded border px-2 py-1 text-xs disabled:opacity-50"
                >
                  {t("Dùng")}
                </button>
              )}
            </div>
            {voucher.applicable && voucher.discount.amount > 0 ? (
              <p className="text-emerald-700">{t("Giảm {amount}", { amount: voucher.discount.formatted })}</p>
            ) : null}
            {voucher.description ? <p className="text-neutral-600">{voucher.description}</p> : null}
            {voucher.conditions.length ? (
              <ul className="list-disc pl-4 text-xs text-neutral-500">
                {voucher.conditions.map((condition) => (
                  <li key={condition}>{condition}</li>
                ))}
              </ul>
            ) : null}
            {voucher.message ? <p className="text-xs text-amber-700">{voucher.message}</p> : null}
            {voucher.expires_label ? <p className="text-xs text-neutral-500">{t("HSD: {date}", { date: voucher.expires_label })}</p> : null}
          </li>
        ))}
      </ul>
      {message ? (
        <p role="alert" className="text-red-600">
          {message}
        </p>
      ) : null}
    </section>
  );
}

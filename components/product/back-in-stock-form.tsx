"use client";

import { useT } from "lib/i18n/client";
import { savedContactAction, waitForStockAction } from "app/actions/back-in-stock";
import type { FormResult } from "lib/action-result";
import type { ContactChannels } from "lib/vanishop/back-in-stock";
import { useEffect, useState, useTransition } from "react";

/** Form "Báo khi có hàng lại" của plugin `vani.back-in-stock` cho SKU đang chọn (đặt `key` theo SKU). */
export function BackInStockForm({ variantId, label, channels }: { variantId: number; label: string; channels: ContactChannels }) {
  const t = useT();
  const [contact, setContact] = useState({ email: "", phone: "" });
  const [result, setResult] = useState<FormResult | null>(null);
  const [pending, start] = useTransition();

  // Khách đăng nhập: điền sẵn liên hệ của tài khoản vào ô còn trống.
  useEffect(() => {
    let cancelled = false;
    savedContactAction()
      .then((saved) => {
        if (saved && !cancelled) setContact((c) => ({ email: c.email || (saved.email ?? ""), phone: c.phone || (saved.phone ?? "") }));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const error = result && !result.ok ? (Object.values(result.fields)[0] ?? result.message) : null;
  const field = "rounded border px-3 py-2";

  return (
    <section aria-labelledby="back-in-stock-title" data-plugin="vani.back-in-stock" className="grid gap-3 rounded-lg border p-4 text-sm">
      <h2 id="back-in-stock-title" className="font-medium">
        {label ? t("Báo khi {label} có hàng lại", { label }) : t("Báo khi có hàng lại")}
      </h2>
      {result?.ok ? (
        <p role="status">{result.message}</p>
      ) : (
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            start(async () => setResult(await waitForStockAction(variantId, form)));
          }}
        >
          <p className="text-neutral-600">{t("Để lại liên hệ, chúng tôi gửi một tin duy nhất khi có hàng.")}</p>
          {channels.email ? (
            <label className="grid gap-1">
              {t("Email")}
              <input
                name="email"
                type="email"
                autoComplete="email"
                maxLength={190}
                required={!channels.phone}
                value={contact.email}
                onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
                className={field}
              />
            </label>
          ) : null}
          {channels.phone ? (
            <label className="grid gap-1">
              {t("Số điện thoại")}
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                maxLength={20}
                required={!channels.email}
                value={contact.phone}
                onChange={(e) => setContact((c) => ({ ...c, phone: e.target.value }))}
                className={field}
              />
            </label>
          ) : null}
          {channels.email && channels.phone ? (
            <p className="text-xs text-neutral-500">{t("Nhập email hoặc số điện thoại, không cần cả hai.")}</p>
          ) : null}
          {error ? (
            <p role="alert" className="text-red-600">
              {error}
            </p>
          ) : null}
          <button type="submit" disabled={pending} className="rounded-full border border-black px-6 py-2.5 disabled:opacity-50">
            {t("Báo tôi khi có hàng")}
          </button>
        </form>
      )}
    </section>
  );
}

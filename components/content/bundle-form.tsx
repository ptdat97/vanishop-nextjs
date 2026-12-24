"use client";

import { useT } from "lib/i18n/client";
import { addBundle } from "app/actions/cart";
import { notifyCartChanged } from "lib/cart-events";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export type BundleItemChoice = {
  name: string;
  slug: string;
  quantity: number;
  available: boolean;
  selectedVariantId: number | null;
  variants: { id: number; label: string; available: boolean }[];
};

/** Chọn phân loại từng món rồi thêm cả combo vào giỏ (như `bundle.blade.php` + bundles.js). */
export function BundleForm({ items, available, children }: { items: BundleItemChoice[]; available: boolean; children: React.ReactNode }) {
  const t = useT();
  const router = useRouter();
  const [choice, setChoice] = useState<(number | null)[]>(items.map((item) => item.selectedVariantId));
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (choice.some((id) => id === null)) {
          setMessage({ ok: false, text: t("Chọn phân loại cho từng món.") });
          return;
        }
        start(async () => {
          const result = await addBundle(items.map((item, index) => ({ variantId: choice[index]!, quantity: item.quantity })));
          if (result.ok) {
            notifyCartChanged(result.itemCount);
            setMessage({ ok: true, text: t("Đã thêm combo vào giỏ.") });
            router.refresh();
          } else {
            setMessage({ ok: false, text: result.message });
          }
        });
      }}
    >
      <ul className="divide-y">
        {items.map((item, index) => (
          <li key={`${item.slug}-${index}`} className="py-3 text-sm">
            <label className="grid gap-1">
              <span className="sr-only">{t("Chọn phân loại cho {name}", { name: item.name })}</span>
              <select
                required
                disabled={!item.available}
                value={choice[index] ?? ""}
                onChange={(event) =>
                  setChoice((current) => current.map((value, i) => (i === index ? Number(event.target.value) || null : value)))
                }
                className="rounded border px-2 py-1.5"
              >
                <option value="">
                  {t("Chọn phân loại —")} {item.name}
                </option>
                {item.variants.map((variant) => (
                  <option key={variant.id} value={variant.id} disabled={!variant.available}>
                    {variant.label}
                    {variant.available ? "" : t(" — hết hàng")}
                  </option>
                ))}
              </select>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        {children}
        <button
          type="submit"
          disabled={!available || pending}
          className="rounded-full bg-black px-6 py-2 text-white disabled:bg-neutral-300"
        >
          {available ? t("Thêm cả combo vào giỏ") : t("Combo tạm hết hàng")}
        </button>
      </div>
      {message ? (
        <p role={message.ok ? "status" : "alert"} className={message.ok ? "mt-2 text-sm text-emerald-700" : "mt-2 text-sm text-red-600"}>
          {message.text}
        </p>
      ) : null}
    </form>
  );
}

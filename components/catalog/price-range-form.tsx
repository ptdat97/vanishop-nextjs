"use client";

import { useHref, useT } from "lib/i18n/client";
import { hrefWith, type SearchParams } from "lib/catalog/listing-params";
import { useRouter } from "next/navigation";

/**
 * Lọc khoảng giá: khách gõ theo đơn vị chính, URL và API theo đơn vị nhỏ nhất của tiền tệ (20 đô la → 2000).
 * `exponent` = số chữ số lẻ của tiền tệ (`store.currency`).
 */
export function PriceRangeForm({
  pathname,
  params,
  range,
  exponent,
}: {
  pathname: string;
  params: SearchParams;
  range: { min: number; max: number };
  exponent: number;
}) {
  const t = useT();
  const href = useHref();
  const router = useRouter();
  const scale = 10 ** exponent;
  const shown = (value: SearchParams[string]) => (typeof value === "string" && value !== "" ? Number(value) / scale : undefined);
  const fields = [
    ["price_min", t("Giá từ"), range.min],
    ["price_max", t("Giá đến"), range.max],
  ] as const;
  return (
    <form
      action={href(pathname)}
      className="flex items-center gap-2 text-sm"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const amount = (name: string) => (form.get(name) ? String(Math.round(Number(form.get(name)) * scale)) : undefined);
        router.push(hrefWith(href(pathname), params, { price_min: amount("price_min"), price_max: amount("price_max"), page: undefined }));
      }}
    >
      {fields.map(([name, label, placeholder]) => (
        <input
          key={name}
          name={name}
          type="number"
          min={0}
          step={exponent ? 1 / scale : 1}
          aria-label={label}
          placeholder={String(placeholder / scale)}
          defaultValue={shown(params[name])}
          className="w-24 rounded border px-2 py-1"
        />
      ))}
      <button className="rounded border px-2 py-1">OK</button>
    </form>
  );
}

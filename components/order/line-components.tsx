"use client";

import { useT } from "lib/i18n/client";
type Component = { variant_id: number; name: string; variant: string; quantity: number };

/** Món của dòng bán theo set (ADR-059): `components` của dòng giỏ, báo giá, đơn; rỗng với SKU thường. */
export function LineComponents({ items }: { items: Component[] | undefined }) {
  const t = useT();
  if (!items?.length) return null;
  return (
    <span role="list" aria-label={t("Set gồm")} data-line-components className="mt-1 grid gap-0.5 text-xs font-normal text-neutral-500">
      {items.map((item) => (
        <span role="listitem" key={item.variant_id}>
          {item.name}
          {item.variant ? ` (${item.variant})` : ""} × {item.quantity}
        </span>
      ))}
    </span>
  );
}

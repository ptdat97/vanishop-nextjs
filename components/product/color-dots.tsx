"use client";

import { useT } from "lib/i18n/client";
import type { ProductCard } from "lib/vanishop/catalog";

/** Chấm màu trên thẻ sản phẩm. */
export function ColorDots({ colors }: { colors: Pick<ProductCard["colors"][number], "code" | "name" | "hex">[] }) {
  const t = useT();
  return (
    <ul className="flex gap-1" aria-label={t("Màu")}>
      {colors.map((color) => (
        <li
          key={color.code}
          title={color.name ?? color.code}
          className="h-3 w-3 rounded-full border border-neutral-300"
          style={{ background: color.hex ?? undefined }}
        />
      ))}
    </ul>
  );
}

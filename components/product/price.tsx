import { T } from "lib/i18n/client";
import type { ProductCard } from "lib/vanishop/catalog";

type Money = { amount: number; formatted: string };
type Range = { min: Money; max: Money; compare_at?: Money | { min: Money; max: Money } | null; discount_percent?: number | null } | null;

/** Giá đã định dạng ở server (`formatted`); client không tự tính. Ẩn giá với khách chưa đăng nhập → nhắc đăng nhập. */
export function PriceRange({ price, hidden, size = "sm" }: { price: Range | ProductCard["price"]; hidden?: boolean; size?: "sm" | "lg" }) {
  if (hidden)
    return (
      <p className="text-sm text-neutral-500">
        <T k="Đăng nhập để xem giá" />
      </p>
    );
  if (!price) return null;
  const range = price as NonNullable<Range>;
  const text = range.min.amount === range.max.amount ? range.min.formatted : `${range.min.formatted} – ${range.max.formatted}`;
  const compare =
    range.compare_at && "formatted" in range.compare_at
      ? range.compare_at.formatted
      : range.compare_at && "min" in range.compare_at
        ? range.compare_at.min.formatted
        : null;
  return (
    <p className={size === "lg" ? "flex items-baseline gap-3 text-2xl font-semibold" : "flex items-baseline gap-2 text-sm font-medium"}>
      <span>{text}</span>
      {compare ? <s className="font-normal text-neutral-400">{compare}</s> : null}
      {range.discount_percent ? (
        <span className="rounded bg-red-600 px-1.5 text-xs font-medium text-white">-{range.discount_percent}%</span>
      ) : null}
    </p>
  );
}

/** Giá của một SKU (`variants[].price`). */
export function VariantPrice({ price }: { price: { amount: Money; compare_at?: Money | null; discount_percent?: number | null } | null }) {
  if (!price) return null;
  return (
    <p className="flex items-baseline gap-3 text-2xl font-semibold">
      <span>{price.amount.formatted}</span>
      {price.compare_at ? <s className="text-base font-normal text-neutral-400">{price.compare_at.formatted}</s> : null}
      {price.discount_percent ? (
        <span className="rounded bg-red-600 px-1.5 text-xs font-medium text-white">-{price.discount_percent}%</span>
      ) : null}
    </p>
  );
}

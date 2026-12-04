"use client";

import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import {
  galleryFor,
  initialSelection,
  resolveVariant,
  selectValue,
  valueState,
  type Selection,
  type VariantProduct,
} from "lib/catalog/variants";
import { PriceRange, VariantPrice } from "./price";

type Money = { amount: number; currency: string; formatted: string };
type Media = { id: number; kind?: "image" | "video"; url: string; srcset?: string | null; poster_url?: string | null; alt?: string | null };
type PdpVariant = VariantProduct["variants"][number] & {
  price: { amount: Money; compare_at: Money | null; discount_percent: number | null } | null;
};

export type PdpProduct = Omit<VariantProduct, "variants" | "media"> & {
  name: string | null;
  price: { min: Money; max: Money; compare_at: Money | null; discount_percent: number | null } | null;
  price_hidden: boolean;
  purchase: { is_purchasable: boolean };
  variants: PdpVariant[];
  media: { gallery: Media[] };
};

const AVAILABILITY: Record<string, string> = { in_stock: "Còn hàng", low_stock: "Sắp hết hàng", out_of_stock: "Hết hàng" };

/**
 * Ảnh + bộ chọn biến thể + giá theo SKU. Mọi con số (giá, tồn) lấy từ API; ở đây chỉ ghép lựa chọn với SKU.
 * SKU đang chọn ghi vào `?sku=` bằng history (không tải lại trang) để chia sẻ link đúng biến thể như Blade.
 */
export function ProductView({ product, sku }: { product: PdpProduct; sku?: string }) {
  const pathname = usePathname();
  const [selection, setSelection] = useState<Selection>(() => initialSelection(product, sku));
  const variant = resolveVariant(product, selection) as PdpVariant | null;
  const gallery = useMemo(() => galleryFor(product.media.gallery, variant), [product.media.gallery, variant]);
  const [active, setActive] = useState(0);
  const shown = gallery[Math.min(active, gallery.length - 1)];

  function choose(option: string, valueId: number) {
    const next = selectValue(product, selection, option, valueId);
    setSelection(next);
    setActive(0);
    const picked = resolveVariant(product, next);
    if (picked) window.history.replaceState(null, "", `${pathname}?sku=${encodeURIComponent(picked.sku)}`);
  }

  const availability = variant?.availability ?? null;
  const canBuy = product.purchase.is_purchasable && variant !== null && availability !== "out_of_stock";

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="grid gap-3">
        <div className="aspect-[2/3] overflow-hidden rounded-lg bg-neutral-100">
          {shown?.kind === "video" ? (
            <video src={shown.url} poster={shown.poster_url ?? undefined} controls className="h-full w-full object-cover" />
          ) : shown ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shown.url}
              srcSet={shown.srcset ?? undefined}
              sizes="(min-width: 768px) 50vw, 100vw"
              alt={shown.alt ?? product.name ?? ""}
              className="h-full w-full object-cover"
            />
          ) : null}
        </div>
        {gallery.length > 1 ? (
          <ul className="flex gap-2 overflow-x-auto">
            {gallery.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Ảnh ${index + 1}`}
                  aria-current={index === active}
                  className={`h-20 w-14 overflow-hidden rounded border ${index === active ? "border-black" : "border-transparent"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.poster_url ?? item.url} alt="" className="h-full w-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="grid content-start gap-5">
        <h1 className="text-2xl font-semibold">{product.name}</h1>
        {product.price_hidden ? (
          <PriceRange price={null} hidden />
        ) : variant ? (
          <VariantPrice price={variant.price} />
        ) : (
          <PriceRange price={product.price} size="lg" />
        )}

        {product.options.map((option) => {
          const current = option.values.find((v) => v.id === selection[option.code]);
          return (
            <fieldset key={option.code} className="grid gap-2">
              <legend className="mb-2 text-sm">
                {option.name}: <span className="font-medium">{current?.name ?? current?.code ?? "—"}</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {option.values.map((value) => {
                  const state = valueState(product, selection, option.code, value.id);
                  const selected = selection[option.code] === value.id;
                  const label = value.name ?? value.code;
                  const base = selected ? "ring-2 ring-black ring-offset-1" : "ring-1 ring-neutral-300";
                  const faded = state === "available" ? "" : "opacity-40";
                  return (
                    <button
                      key={value.id}
                      type="button"
                      onClick={() => choose(option.code, value.id)}
                      aria-pressed={selected}
                      title={state === "out_of_stock" ? `${label} — hết hàng` : state === "unavailable" ? `${label} — không có` : label}
                      className={
                        option.display_type === "swatch"
                          ? `h-8 w-8 rounded-full ${base} ${faded}`
                          : `min-w-12 rounded px-3 py-1.5 text-sm ${base} ${faded} ${state === "out_of_stock" ? "line-through" : ""}`
                      }
                      style={option.display_type === "swatch" ? { background: value.hex ?? undefined } : undefined}
                    >
                      {option.display_type === "swatch" ? <span className="sr-only">{label}</span> : label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}

        <p className="text-sm text-neutral-600">
          {variant ? (availability ? AVAILABILITY[availability] : null) : "Chọn đủ tuỳ chọn để xem tình trạng"}
          {variant ? <span className="ml-2 text-neutral-400">SKU {variant.sku}</span> : null}
        </p>

        {/* Thêm vào giỏ: N2 (Cart API). */}
        <button
          type="button"
          disabled
          title="Giỏ hàng sẽ có ở giai đoạn N2"
          className="rounded-full bg-black px-6 py-3 text-white disabled:cursor-not-allowed disabled:opacity-50"
          data-can-buy={canBuy}
        >
          {canBuy ? "Thêm vào giỏ" : "Hết hàng"}
        </button>
      </div>
    </div>
  );
}

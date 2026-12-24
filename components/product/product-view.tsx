"use client";

import type { MessageKey } from "lib/i18n/translate";
import { useT } from "lib/i18n/client";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import {
  galleryFor,
  initialSelection,
  purchasable,
  resolveVariant,
  selectValue,
  valueImage,
  valueState,
  type Selection,
  type VariantProduct,
} from "lib/catalog/variants";
import { AddToCart } from "components/cart/add-to-cart";
import type { ContactChannels } from "lib/vanishop/back-in-stock";
import { BackInStockForm } from "./back-in-stock-form";
import { useMemberPrices } from "./member-prices";
import { PriceRange, VariantPrice } from "./price";
import { SetContents, type SetComponent } from "./set-contents";

type Money = { amount: number; currency: string; formatted: string };
type Media = { id: number; kind?: "image" | "video"; url: string; srcset?: string | null; poster_url?: string | null; alt?: string | null };
type PdpVariant = VariantProduct["variants"][number] & {
  price: { amount: Money; compare_at: Money | null; discount_percent: number | null } | null;
  components: SetComponent[];
};

export type PdpProduct = Omit<VariantProduct, "variants" | "media"> & {
  id: number;
  name: string | null;
  price: { min: Money; max: Money; compare_at: Money | null; discount_percent: number | null } | null;
  price_hidden: boolean;
  purchase: { is_purchasable: boolean };
  variants: PdpVariant[];
  media: { gallery: Media[] };
};

const AVAILABILITY: Record<string, MessageKey> = { in_stock: "Còn hàng", low_stock: "Sắp hết hàng", out_of_stock: "Hết hàng" };

/**
 * Ảnh + bộ chọn biến thể + giá theo SKU. Mọi con số (giá, tồn) lấy từ API; ở đây chỉ ghép lựa chọn với SKU.
 * SKU đang chọn ghi vào `?sku=` bằng history (không tải lại trang) để chia sẻ link đúng biến thể như Blade.
 */
export function ProductView({
  product,
  sku,
  shipTo,
  backInStock,
}: {
  product: PdpProduct;
  sku?: string;
  /** Nước đang chọn ở "Giao đến"; null khi cửa hàng chỉ có một thị trường. */
  shipTo: string | null;
  /** Ô liên hệ của plugin `vani.back-in-stock`; null khi plugin tắt. */
  backInStock: ContactChannels | null;
}) {
  const t = useT();
  const pathname = usePathname();
  const [selection, setSelection] = useState<Selection>(() => initialSelection(product, sku));
  const variant = resolveVariant(product, selection) as PdpVariant | null;
  const gallery = useMemo(() => galleryFor(product.media.gallery, variant), [product.media.gallery, variant]);
  const [active, setActive] = useState(0);
  const shown = gallery[Math.min(active, gallery.length - 1)];
  // Trang sản phẩm cache chung; giá thành viên (G33) hỏi sau khi trang hiện. Khoảng giá chỉ cần khi cửa hàng ẩn giá.
  const variantIds = useMemo(() => product.variants.map((v) => v.id), [product.variants]);
  const member = useMemberPrices(variantIds, product.price_hidden ? [product.id] : []);
  const memberVariantPrice = variant ? member?.prices[String(variant.id)] : undefined;
  const memberRange = member?.products[String(product.id)];

  function choose(option: string, valueId: number) {
    const next = selectValue(product, selection, option, valueId);
    setSelection(next);
    setActive(0);
    const picked = resolveVariant(product, next);
    if (picked) window.history.replaceState(null, "", `${pathname}?sku=${encodeURIComponent(picked.sku)}`);
  }

  const availability = variant?.availability ?? null;
  const notSoldHere = availability === "not_in_market";
  const contents = variant ?? product.variants.find((v) => v.is_active && v.is_default) ?? product.variants.find((v) => v.is_active);
  const canBuy = product.purchase.is_purchasable && variant !== null && purchasable(variant);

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
                  aria-label={t("Ảnh {number}", { number: index + 1 })}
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
        {memberVariantPrice ? (
          <div className="grid gap-1" data-member-price>
            <p className="flex items-baseline gap-3 text-2xl font-semibold">
              <span>{memberVariantPrice.formatted}</span>
              {variant?.price ? <s className="text-base font-normal text-neutral-400">{variant.price.amount.formatted}</s> : null}
            </p>
            <p className="text-xs text-emerald-700">
              {t("Giá thành viên")}
              {member?.group ? ` (${member.group})` : ""}
            </p>
          </div>
        ) : product.price_hidden ? (
          <PriceRange price={memberRange ?? null} hidden={!memberRange} size="lg" />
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
                  const image = valueImage(option.display_type, value);
                  const swatch = !image && option.display_type === "swatch";
                  const base = selected ? "ring-2 ring-black ring-offset-1" : "ring-1 ring-neutral-300";
                  const faded = state === "available" ? "" : "opacity-40";
                  return (
                    <button
                      key={value.id}
                      type="button"
                      onClick={() => choose(option.code, value.id)}
                      aria-pressed={selected}
                      title={
                        state === "out_of_stock"
                          ? t("{label} — hết hàng", { label })
                          : state === "unavailable"
                            ? t("{label} — không có", { label })
                            : label
                      }
                      className={
                        image
                          ? `w-12 overflow-hidden rounded ${base} ${faded}`
                          : swatch
                            ? `h-8 w-8 rounded-full ${base} ${faded}`
                            : `min-w-12 rounded px-3 py-1.5 text-sm ${base} ${faded} ${state === "out_of_stock" ? "line-through" : ""}`
                      }
                      style={swatch ? { background: value.hex ?? undefined } : undefined}
                    >
                      {image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={image} alt={label} width={48} height={72} loading="lazy" className="aspect-[2/3] w-full object-cover" />
                      ) : swatch ? (
                        <span className="sr-only">{label}</span>
                      ) : (
                        label
                      )}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}

        <p className="text-sm text-neutral-600">
          {notSoldHere
            ? shipTo
              ? t("Chưa bán ở {place}", { place: shipTo })
              : t("Chưa bán ở nơi giao đang chọn")
            : variant
              ? availability && AVAILABILITY[availability]
                ? t(AVAILABILITY[availability])
                : null
              : t("Chọn đủ tuỳ chọn để xem tình trạng")}
          {variant ? <span className="ml-2 text-neutral-400">SKU {variant.sku}</span> : null}
        </p>

        <AddToCart
          variantId={variant?.id ?? null}
          track={
            variant?.price
              ? {
                  sku: variant.sku,
                  name: product.name ?? "",
                  unitAmount: variant.price.amount.amount,
                  currency: variant.price.amount.currency,
                }
              : null
          }
          disabledReason={
            product.price_hidden && !member
              ? t("Đăng nhập để mua")
              : variant === null
                ? t("Chọn đủ tuỳ chọn")
                : notSoldHere
                  ? shipTo
                    ? t("Chưa bán ở {place}", { place: shipTo })
                    : t("Chưa bán ở nơi giao đang chọn")
                  : !canBuy
                    ? t("Hết hàng")
                    : null
          }
        />
        {backInStock && variant && availability === "out_of_stock" ? (
          <BackInStockForm key={variant.id} variantId={variant.id} label={optionLabel(product, variant)} channels={backInStock} />
        ) : null}
        <SetContents items={contents?.components ?? []} chosen={variant !== null} />
      </div>
    </div>
  );
}

/** Size/màu của SKU, vd. "Đen / M"; rỗng khi sản phẩm không có tuỳ chọn. */
function optionLabel(product: PdpProduct, variant: PdpVariant): string {
  return product.options
    .map((option) => {
      const picked = variant.option_values.find((v) => v.option === option.code)?.value_id;
      const value = option.values.find((v) => v.id === picked);
      return value?.name ?? value?.code;
    })
    .filter(Boolean)
    .join(" / ");
}

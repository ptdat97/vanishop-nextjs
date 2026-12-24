"use client";

import type { MessageKey } from "lib/i18n/translate";
import { useT } from "lib/i18n/client";
import { FreeShippingProgress } from "components/order/free-shipping-progress";
import { PromotionHints } from "components/order/promotion-hints";
import { applyVouchers, changeQuantity, deleteLine, selectAll, toggleLine, type CartActionResult } from "app/actions/cart";
import { LineComponents } from "components/order/line-components";
import { notifyCartChanged } from "lib/cart-events";
import type { Cart } from "lib/vanishop/cart";
import { extensionOf } from "lib/vanishop/extensions";
import Link from "components/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";

const ISSUES: Record<string, MessageKey> = {
  unavailable: "Sản phẩm không còn bán",
  not_in_market: "Chưa bán ở nơi giao đang chọn",
  insufficient_stock: "Không đủ hàng cho số lượng này",
  price_changed: "Giá đã thay đổi so với lúc thêm vào giỏ",
};

/** `wallet`: ví voucher của plugin khi đang bật (dựng ở server). */
export function CartView({ cart, wallet }: { cart: Cart; wallet?: ReactNode }) {
  const t = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [voucher, setVoucher] = useState("");

  const act = (action: () => Promise<CartActionResult>) =>
    start(async () => {
      const result = await action();
      if (result.ok) {
        notifyCartChanged(result.itemCount);
        setMessage(result.rejected?.length ? result.rejected.map((r) => `${r.code}: ${r.reason}`).join("; ") : null);
      } else {
        setMessage(result.message);
      }
      router.refresh();
    });

  const allSelected = cart.lines.every((line) => line.selected);
  const summary = cart.discount_summary;

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_320px]" aria-busy={pending}>
      <div>
        <FreeShippingProgress progress={extensionOf(cart, "cart", "vani.promotion-rules")?.free_shipping_progress} />
        <label className="my-3 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={(e) =>
              act(() =>
                selectAll(
                  cart.lines.map((l) => l.id),
                  e.target.checked,
                ),
              )
            }
          />
          {t("Chọn tất cả ({count})", { count: cart.lines.length })}
        </label>
        <ul className="divide-y border-y">
          {cart.lines.map((line) => (
            <li key={line.id} className="flex gap-4 py-4">
              <input
                type="checkbox"
                aria-label={t("Chọn {name}", { name: line.product?.name ?? line.sku ?? "" })}
                checked={line.selected}
                onChange={(e) => act(() => toggleLine(line.id, e.target.checked))}
              />
              {line.product?.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={line.product.image_url ?? ""} alt="" className="h-24 w-16 rounded object-cover" />
              ) : null}
              <div className="grid flex-1 gap-1 text-sm">
                {line.product ? (
                  <Link href={`/san-pham/${line.product.slug}`} className="font-medium">
                    {line.product.name}
                  </Link>
                ) : (
                  <span className="font-medium">{line.sku}</span>
                )}
                <span className="text-neutral-500">{line.product?.variant_label}</span>
                <LineComponents items={line.components} />
                <span>
                  {line.unit_price?.formatted}
                  {line.compare_at ? <s className="ml-2 text-neutral-400">{line.compare_at.formatted}</s> : null}
                </span>
                {(line.issues.includes("not_in_market") ? ["not_in_market"] : line.issues).map((issue) => (
                  <span key={issue} className="text-red-600" data-issue={issue}>
                    {ISSUES[issue] ? t(ISSUES[issue]) : issue}
                  </span>
                ))}
                <div className="mt-1 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={t("Giảm số lượng")}
                    className="h-8 w-8 rounded border"
                    onClick={() => act(() => changeQuantity(line.id, line.quantity - 1))}
                  >
                    −
                  </button>
                  <span className="w-8 text-center">{line.quantity}</span>
                  <button
                    type="button"
                    aria-label={t("Tăng số lượng")}
                    className="h-8 w-8 rounded border"
                    onClick={() => act(() => changeQuantity(line.id, line.quantity + 1))}
                  >
                    +
                  </button>
                  <button type="button" className="ml-4 text-neutral-500 underline" onClick={() => act(() => deleteLine(line.id))}>
                    {t("Xoá")}
                  </button>
                </div>
              </div>
              <span className="text-sm font-medium">{line.line_total?.formatted}</span>
            </li>
          ))}
        </ul>
      </div>

      <aside className="grid content-start gap-4 rounded-lg border p-4">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            act(() => applyVouchers([...cart.voucher_codes, voucher]));
            setVoucher("");
          }}
        >
          <input
            value={voucher}
            onChange={(e) => setVoucher(e.target.value)}
            placeholder={t("Mã giảm giá")}
            maxLength={64}
            className="flex-1 rounded border px-3 py-2 text-sm"
          />
          <button type="submit" className="rounded border px-3 text-sm" disabled={!voucher.trim()}>
            {t("Áp dụng")}
          </button>
        </form>
        {cart.voucher_codes.length ? (
          <ul className="flex flex-wrap gap-2 text-sm">
            {cart.voucher_codes.map((code) => (
              <li key={code} className="flex items-center gap-1 rounded bg-neutral-100 px-2 py-1">
                {code}
                <button
                  type="button"
                  aria-label={t("Bỏ mã {code}", { code })}
                  onClick={() => act(() => applyVouchers(cart.voucher_codes.filter((c) => c !== code)))}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {wallet}
        {message ? (
          <p role="alert" className="text-sm text-red-600">
            {message}
          </p>
        ) : null}
        <dl className="grid grid-cols-2 gap-1 text-sm">
          <dt>{t("Đã chọn ({count})", { count: cart.selected_count })}</dt>
          <dd className="text-right font-semibold">{cart.selected_subtotal.formatted}</dd>
          {/* Tóm tắt giảm giá của VaniShop (0.5.166) — cùng số trang giỏ Blade: mã đang gắn hoặc giảm tự động. */}
          {summary && summary.discount.amount > 0 ? (
            <>
              <dt className="text-emerald-700">
                {t("Giảm giá")}
                {summary.code ? ` (${summary.code})` : ""}
              </dt>
              <dd className="text-right text-emerald-700" data-vani-value="cart.discount">
                −{summary.discount.formatted}
              </dd>
              <dt>{t("Tổng tạm tính")}</dt>
              <dd className="text-right font-semibold" data-vani-value="cart.estimated_total">
                {summary.total.formatted}
              </dd>
            </>
          ) : null}
        </dl>
        <PromotionHints hints={cart.promotion_hints} />
        {/* Khuyến mãi tự động không áp thêm vì sản phẩm đã giảm tối đa (VaniShop 0.5.199). */}
        {(cart.skipped_promotions ?? []).map((skipped) => (
          <p key={skipped.name} className="text-xs text-neutral-500" data-pricing-note>
            {skipped.message}
          </p>
        ))}
        <p className="text-xs text-neutral-500">{t("Phí giao tính ở bước thanh toán.")}</p>
        {cart.checkout_ready ? (
          <Link href="/thanh-toan" className="rounded-full bg-black px-6 py-3 text-center text-white">
            {t("Thanh toán|mua")}
          </Link>
        ) : (
          <span className="rounded-full bg-neutral-300 px-6 py-3 text-center text-white" aria-disabled>
            {t("Thanh toán|mua")}
          </span>
        )}
      </aside>
    </div>
  );
}

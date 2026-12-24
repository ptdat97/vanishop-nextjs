"use client";

import { useT } from "lib/i18n/client";
import { addToCart, buyNow, type CartActionResult } from "app/actions/cart";
import { emitCartUpdated } from "components/tracking/track-event";
import { notifyCartChanged } from "lib/cart-events";
import Link from "components/link";
import { useState, useTransition } from "react";

/** Thêm vào giỏ / mua ngay qua server action (BFF giữ token giỏ). Lỗi hiển thị câu của Cart API theo `code`. */
/** Dữ liệu cho `vani:cart-updated` (đo lường `add_to_cart`, G41) của SKU đang chọn. */
export type CartTrackItem = { sku: string | null; name: string; unitAmount: number; currency: string };

export function AddToCart({
  variantId,
  disabledReason,
  track,
}: {
  variantId: number | null;
  disabledReason: string | null;
  track?: CartTrackItem | null;
}) {
  const t = useT();
  const [quantity, setQuantity] = useState(1);
  const [result, setResult] = useState<CartActionResult | null>(null);
  const [pending, start] = useTransition();
  const disabled = variantId === null || disabledReason !== null || pending;

  const submit = (action: typeof addToCart) =>
    start(async () => {
      if (variantId === null) return;
      const outcome = await action(variantId, quantity);
      setResult(outcome);
      if (!outcome.ok) return;
      notifyCartChanged(outcome.itemCount);
      if (track) {
        emitCartUpdated({
          action: "add",
          variant_id: variantId,
          sku: track.sku,
          name: track.name,
          quantity,
          unit_amount: track.unitAmount,
          currency: track.currency,
        });
      }
    });

  return (
    <div className="grid gap-3">
      <div className="flex gap-3">
        <label className="sr-only" htmlFor="quantity">
          {t("Số lượng")}
        </label>
        <input
          id="quantity"
          type="number"
          min={1}
          max={1000}
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, Math.min(1000, Number(e.target.value) || 1)))}
          className="w-20 rounded-full border px-4 py-3 text-center"
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => submit(addToCart)}
          className="flex-1 rounded-full bg-black px-6 py-3 text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {disabledReason ?? (pending ? t("Đang thêm…") : t("Thêm vào giỏ"))}
        </button>
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={() => submit(buyNow)}
        className="rounded-full border border-black px-6 py-3 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {t("Mua ngay")}
      </button>
      {result?.ok ? (
        <p role="status" className="text-sm text-green-700">
          {t("Đã thêm vào giỏ.")}{" "}
          <Link href="/gio-hang" className="underline">
            {t("Xem giỏ hàng ({count})", { count: result.itemCount })}
          </Link>
        </p>
      ) : result ? (
        <p role="alert" className="text-sm text-red-600" data-code={result.code}>
          {result.message}
        </p>
      ) : null}
    </div>
  );
}

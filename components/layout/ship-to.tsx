"use client";

import { setShipToAction } from "app/actions/market";
import type { ShipTo } from "lib/vanishop/market";
import { useTransition } from "react";

/** Ô "Giao đến" ở chân trang: đổi nước rồi tải lại trang để mọi giá theo tiền tệ mới. Khoảng giá đang lọc theo tiền tệ cũ thì bỏ. */
export function ShipToSelect({ options, current, label }: { options: ShipTo["options"]; current: string; label: string }) {
  const [pending, start] = useTransition();
  const change = (country: string) =>
    start(async () => {
      await setShipToAction(country);
      const currencyOf = (code: string) => options.find((option) => option.country === code)?.currency;
      const url = new URL(window.location.href);
      if (currencyOf(country) !== currencyOf(current)) ["price_min", "price_max", "page"].forEach((key) => url.searchParams.delete(key));
      if (url.href === window.location.href) window.location.reload();
      else window.location.assign(url);
    });
  return (
    <label className="flex items-center gap-2">
      {label}
      <select
        value={current}
        disabled={pending}
        onChange={(e) => change(e.target.value)}
        autoComplete="off"
        className="min-h-11 max-w-56 rounded border bg-white px-3"
      >
        {options.map((option) => (
          <option key={option.country} value={option.country}>
            {option.label} ({option.currency})
          </option>
        ))}
      </select>
    </label>
  );
}

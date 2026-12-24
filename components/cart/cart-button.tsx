"use client";

import { useHref } from "lib/i18n/client";
import { ShoppingBagIcon } from "@heroicons/react/24/outline";
import { CART_CHANGED } from "lib/cart-events";
import Link from "components/link";
import { useEffect, useState } from "react";

export function CartButton({ label }: { label: string }) {
  const href = useHref();
  const [count, setCount] = useState(0);

  useEffect(() => {
    const load = () =>
      fetch(href("/api/cart"), { cache: "no-store" })
        .then((r) => r.json() as Promise<{ data: { item_count: number } }>)
        .then((body) => setCount(body.data.item_count))
        .catch(() => undefined);
    const onChange = (event: Event) => {
      const itemCount = (event as CustomEvent<{ itemCount?: number }>).detail?.itemCount;
      if (typeof itemCount === "number") setCount(itemCount);
      else void load();
    };
    void load();
    window.addEventListener(CART_CHANGED, onChange);
    return () => window.removeEventListener(CART_CHANGED, onChange);
  }, [href]);

  return (
    <Link
      href="/gio-hang"
      aria-label={count ? `${label} (${count})` : label}
      className="relative flex h-11 w-11 items-center justify-center rounded-md border border-neutral-200"
    >
      <ShoppingBagIcon className="h-4" />
      {count ? <span className="absolute -top-2 -right-2 rounded bg-black px-1.5 text-[11px] font-medium text-white">{count}</span> : null}
    </Link>
  );
}

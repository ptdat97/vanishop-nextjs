"use client";

import { useHref, useT } from "lib/i18n/client";
import { ProductCard } from "components/product/product-card";
import { readLocalWishlist, toggleWishlist, writeLocalWishlist } from "lib/catalog/wishlist-local";
import type { ProductCard as Card } from "lib/vanishop/catalog";
import { useEffect, useState } from "react";

/**
 * Danh sách yêu thích của khách vãng lai (`/yeu-thich`): id trong trình duyệt, thẻ sản phẩm từ catalog công khai
 * (`GET /products?ids=` qua BFF) — như trang `guest` của plugin `vani.wishlist`. Mẫu không còn bán thì không hiện.
 */
export function GuestWishlist() {
  const href = useHref();
  const t = useT();
  const [cards, setCards] = useState<Card[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = () => {
    const ids = readLocalWishlist();
    if (ids.length === 0) {
      setCards([]);
      return;
    }
    setFailed(false);
    fetch(href(`/api/products/cards?ids=${ids.join(",")}`))
      .then((response) =>
        response.ok ? (response.json() as Promise<{ data: Card[] }>) : Promise.reject(new Error(String(response.status))),
      )
      .then((body) => {
        const byId = new Map((body.data ?? []).map((card) => [card.id, card]));
        setCards(ids.map((id) => byId.get(id)).filter((card): card is Card => card !== undefined));
      })
      .catch(() => setFailed(true));
  };
  useEffect(load, []);

  if (failed) {
    return (
      <p role="alert" className="text-sm text-red-600">
        {t("Không tải được danh sách.")}{" "}
        <button type="button" onClick={load} className="underline">
          {t("Thử lại")}
        </button>
      </p>
    );
  }
  if (cards === null) return <p className="text-neutral-500">{t("Đang tải…")}</p>;
  if (cards.length === 0) return <p className="text-neutral-600">{t("Chưa có sản phẩm yêu thích.")}</p>;
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4" aria-live="polite">
      {cards.map((card) => (
        <li key={card.id} className="grid gap-2">
          <ProductCard product={card} />
          <button
            type="button"
            className="justify-self-start text-sm text-neutral-500 underline"
            onClick={() => {
              writeLocalWishlist(toggleWishlist(readLocalWishlist(), card.id, false));
              setCards((current) => (current ?? []).filter((c) => c.id !== card.id));
            }}
          >
            {t("Bỏ khỏi yêu thích")}
          </button>
        </li>
      ))}
    </ul>
  );
}

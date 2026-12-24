"use client";

import { useHref, useT } from "lib/i18n/client";
import { mergeWishlistAction, setWishlistedAction } from "app/actions/account";
import { readLocalWishlist, toggleWishlist, writeLocalWishlist } from "lib/catalog/wishlist-local";
import Link from "components/link";
import { useEffect, useState, useTransition } from "react";

type State = { signedIn: boolean; ids: number[] };

/**
 * Nút tim của plugin `vani.wishlist` (chỉ hiện khi plugin bật), như wishlist.js của Blade: khách vãng lai lưu trong
 * trình duyệt; đã đăng nhập thì lưu ở VaniShop, lần đầu gộp danh sách của trình duyệt rồi xoá bản cục bộ. Trang sản phẩm
 * cache chung nên trạng thái hỏi sau qua BFF.
 */
export function WishlistButton({ productId }: { productId: number }) {
  const href = useHref();
  const t = useT();
  const [state, setState] = useState<State | undefined>(undefined);
  const [pending, start] = useTransition();

  useEffect(() => {
    let alive = true;
    fetch(href("/api/account/wishlist"), { cache: "no-store" })
      .then((response) => (response.ok ? (response.json() as Promise<{ ids: number[] | null }>) : { ids: null }))
      .catch(() => ({ ids: null }))
      .then(async ({ ids }) => {
        const local = readLocalWishlist();
        if (ids === null) return { signedIn: false, ids: local };
        if (local.length === 0) return { signedIn: true, ids };
        const merged = await mergeWishlistAction(local).catch(() => ({ ids: null }));
        if (merged.ids === null) return { signedIn: true, ids };
        writeLocalWishlist([]);
        return { signedIn: true, ids: merged.ids };
      })
      .then((next) => alive && setState(next));
    return () => {
      alive = false;
    };
  }, [href]);

  if (state === undefined) return null;
  const saved = state.ids.includes(productId);
  return (
    <div className="grid justify-items-start gap-1" data-plugin="vani.wishlist">
      <button
        type="button"
        disabled={pending}
        aria-pressed={saved}
        onClick={() =>
          start(async () => {
            if (!state.signedIn) {
              const ids = toggleWishlist(readLocalWishlist(), productId, !saved);
              writeLocalWishlist(ids);
              setState({ signedIn: false, ids });
              return;
            }
            const result = await setWishlistedAction(productId, !saved);
            setState(result.ids === null ? { signedIn: false, ids: readLocalWishlist() } : { signedIn: true, ids: result.ids });
          })
        }
        className="rounded-full border px-4 py-2 text-sm disabled:opacity-50"
      >
        {saved ? t("♥ Đã yêu thích") : t("♡ Yêu thích")}
      </button>
      {!state.signedIn && saved ? (
        <Link href="/yeu-thich" className="text-xs text-neutral-500 underline">
          {t("Xem danh sách yêu thích")}
        </Link>
      ) : null}
    </div>
  );
}

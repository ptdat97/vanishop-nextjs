"use client";

import { setWishlistedAction } from "app/actions/account";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

/**
 * Nút tim của plugin `vani.wishlist` (chỉ hiện khi plugin bật). Trang sản phẩm cache chung nên trạng thái hỏi sau qua BFF;
 * khách chưa đăng nhập → link đăng nhập rồi quay lại.
 */
export function WishlistButton({ productId }: { productId: number }) {
  const pathname = usePathname();
  const [ids, setIds] = useState<number[] | null | undefined>(undefined);
  const [pending, start] = useTransition();
  useEffect(() => {
    let alive = true;
    fetch("/api/account/wishlist", { cache: "no-store" })
      .then((response) => (response.ok ? (response.json() as Promise<{ ids: number[] | null }>) : { ids: null }))
      .then((body) => alive && setIds(body.ids))
      .catch(() => alive && setIds(null));
    return () => {
      alive = false;
    };
  }, []);

  if (ids === undefined) return null;
  if (ids === null) {
    return (
      <Link
        href={`/tai-khoan/dang-nhap?quay-lai=${encodeURIComponent(pathname)}`}
        className="text-sm underline"
        data-plugin="vani.wishlist"
      >
        Đăng nhập để lưu yêu thích
      </Link>
    );
  }
  const saved = ids.includes(productId);
  return (
    <button
      type="button"
      disabled={pending}
      aria-pressed={saved}
      onClick={() =>
        start(async () => {
          const result = await setWishlistedAction(productId, !saved);
          setIds(result.ids);
        })
      }
      className="justify-self-start rounded-full border px-4 py-2 text-sm disabled:opacity-50"
      data-plugin="vani.wishlist"
    >
      {saved ? "♥ Đã yêu thích" : "♡ Yêu thích"}
    </button>
  );
}

"use client";

import { mergeWishlistAction } from "app/actions/account";
import { readLocalWishlist, writeLocalWishlist } from "lib/catalog/wishlist-local";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Khách vừa đăng nhập: gộp danh sách yêu thích của trình duyệt vào tài khoản rồi xoá bản cục bộ (như wishlist.js). */
export function WishlistMerge() {
  const router = useRouter();
  useEffect(() => {
    const local = readLocalWishlist();
    if (local.length === 0) return;
    mergeWishlistAction(local)
      .then((result) => {
        if (result.ids === null) return;
        writeLocalWishlist([]);
        router.refresh();
      })
      .catch(() => undefined);
  }, [router]);
  return null;
}

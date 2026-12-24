"use client";

import { useT } from "lib/i18n/client";
import { setWishlistedAction } from "app/actions/account";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

/** Bỏ một sản phẩm khỏi danh sách yêu thích rồi tải lại trang. */
export function WishlistRemove({ productId }: { productId: number }) {
  const t = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await setWishlistedAction(productId, false);
          router.refresh();
        })
      }
      className="justify-self-start text-xs text-neutral-500 underline disabled:opacity-50"
    >
      {t("Bỏ khỏi yêu thích")}
    </button>
  );
}

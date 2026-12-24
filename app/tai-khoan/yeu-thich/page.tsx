import { getT } from "lib/i18n/server";
import { AccountNav, pluginPageEnabled } from "components/account/nav";
import { WishlistMerge } from "components/account/wishlist-merge";
import { WishlistRemove } from "components/account/wishlist-remove";
import { ProductCard } from "components/product/product-card";
import { requireMe } from "lib/vanishop/account";
import { getWishlist, WISHLIST_PLUGIN } from "lib/vanishop/wishlist";
import type { Metadata } from "next";
import Link from "components/link";
import { notFound } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Sản phẩm yêu thích") };
}

/** Plugin `vani.wishlist`: danh sách yêu thích (`GET /x/vani-wishlist/items`). */
export default async function WishlistPage() {
  const t = await getT();
  if (!(await pluginPageEnabled("/tai-khoan/yeu-thich"))) notFound();
  await requireMe("/tai-khoan/yeu-thich");
  const items = (await getWishlist()) ?? [];
  return (
    <div data-plugin={WISHLIST_PLUGIN}>
      <AccountNav />
      <WishlistMerge />
      <h1 className="mb-4 text-2xl font-semibold">{t("Sản phẩm yêu thích")}</h1>
      {items.length ? (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.product_id} className="grid gap-2">
              <ProductCard product={item.product} />
              <WishlistRemove productId={item.product_id} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-neutral-600">
          {t("Chưa có sản phẩm nào.")}{" "}
          <Link href="/" className="underline">
            {t("Xem sản phẩm")}
          </Link>
        </p>
      )}
    </div>
  );
}

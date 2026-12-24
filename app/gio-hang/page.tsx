import { getT } from "lib/i18n/server";
import { CartView } from "components/cart/cart-view";
import { VoucherWallet } from "components/cart/voucher-wallet";
import { RecentlyViewedOnCart } from "components/product/recently-viewed";
import { getCart } from "lib/vanishop/cart";
import { COUPON_CODE_PLUGIN, getWallet } from "lib/vanishop/coupons";
import { getStore, pluginSettings } from "lib/vanishop/store";
import type { Metadata } from "next";
import Link from "components/link";

/** Theo cookie của khách: không bao giờ dựng sẵn hay cache. */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Giỏ hàng"), robots: { index: false } };
}

/** Giỏ hàng (cùng URL với Blade). Dữ liệu và kiểm tra (tồn, giá đổi, sẵn sàng thanh toán) đều từ Cart API. */
export default async function CartPage() {
  const t = await getT();
  const [cart, store] = await Promise.all([getCart(), getStore()]);
  const wallet = cart?.lines.length && pluginSettings(store, COUPON_CODE_PLUGIN) ? await getWallet() : null;
  const recent = pluginSettings(store, "vani.recently-viewed");
  return (
    <div className="mx-auto max-w-screen-lg px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">{t("Giỏ hàng")}</h1>
      {cart && cart.lines.length > 0 ? (
        <CartView cart={cart} wallet={wallet ? <VoucherWallet wallet={wallet} codes={cart.voucher_codes} /> : null} />
      ) : (
        <p className="text-neutral-600">
          {t("Giỏ hàng đang trống.")}{" "}
          <Link href="/danh-muc" className="underline">
            {t("Tiếp tục mua sắm")}
          </Link>
        </p>
      )}
      {recent?.recent_on_cart ? (
        <RecentlyViewedOnCart
          limit={Number(recent.recent_on_cart_limit) || 12}
          exclude={(cart?.lines ?? []).flatMap((line) => line.product?.slug ?? [])}
        />
      ) : null}
    </div>
  );
}

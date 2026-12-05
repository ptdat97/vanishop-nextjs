import { CartView } from "components/cart/cart-view";
import { VoucherWallet } from "components/cart/voucher-wallet";
import { getCart } from "lib/vanishop/cart";
import { COUPON_CODE_PLUGIN, getWallet } from "lib/vanishop/coupons";
import { getStore, pluginSettings } from "lib/vanishop/store";
import type { Metadata } from "next";
import Link from "next/link";

/** Theo cookie của khách: không bao giờ dựng sẵn hay cache. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Giỏ hàng", robots: { index: false } };

/** Giỏ hàng (cùng URL với Blade). Dữ liệu và kiểm tra (tồn, giá đổi, sẵn sàng thanh toán) đều từ Cart API. */
export default async function CartPage() {
  const cart = await getCart();
  const wallet = cart?.lines.length && pluginSettings(await getStore(), COUPON_CODE_PLUGIN) ? await getWallet() : null;
  return (
    <div className="mx-auto max-w-screen-lg px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Giỏ hàng</h1>
      {cart && cart.lines.length > 0 ? (
        <CartView cart={cart} wallet={wallet ? <VoucherWallet wallet={wallet} codes={cart.voucher_codes} /> : null} />
      ) : (
        <p className="text-neutral-600">
          Giỏ hàng đang trống.{" "}
          <Link href="/danh-muc" className="underline">
            Tiếp tục mua sắm
          </Link>
        </p>
      )}
    </div>
  );
}

import { CheckoutForm } from "components/checkout/checkout-form";
import { getCart } from "lib/vanishop/cart";
import { getProvinces, quote } from "lib/vanishop/checkout";
import { COUPON_CODE_PLUGIN, getWallet } from "lib/vanishop/coupons";
import { getStore, pluginSettings } from "lib/vanishop/store";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

/** Theo cookie của khách: không bao giờ dựng sẵn hay cache. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Thanh toán", robots: { index: false } };

/** Thanh toán (cùng URL với Blade). Tổng tiền, phí giao, phương thức đều do Checkout API tính; trang chỉ thu thập đầu vào. */
export default async function CheckoutPage() {
  const cart = await getCart();
  if (!cart || !cart.checkout_ready) redirect("/gio-hang");
  const [provinces, initial, store] = await Promise.all([getProvinces(), quote({}), getStore()]);
  if (!initial) redirect("/gio-hang");
  const wallet = pluginSettings(store, COUPON_CODE_PLUGIN) ? await getWallet() : null;
  return (
    <div className="mx-auto max-w-screen-lg px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Thanh toán</h1>
      {store.guest_checkout ? (
        <CheckoutForm provinces={provinces} initialQuote={initial} wallet={wallet} voucherCodes={cart.voucher_codes} />
      ) : (
        // Cửa hàng bắt đăng nhập mới được đặt: đăng nhập ở N3.
        <p>Cửa hàng yêu cầu đăng nhập để đặt hàng.</p>
      )}
    </div>
  );
}

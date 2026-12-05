import { CheckoutForm } from "components/checkout/checkout-form";
import { TrackEvent } from "components/tracking/track-event";
import { trackingOf } from "lib/catalog/tracking-data";
import { getCart } from "lib/vanishop/cart";
import { getProvinces, quote } from "lib/vanishop/checkout";
import { COUPON_CODE_PLUGIN, getWallet } from "lib/vanishop/coupons";
import { getMe } from "lib/vanishop/account";
import { getStore, pluginSettings } from "lib/vanishop/store";
import Link from "next/link";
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
  const me = await getMe();
  return (
    <div className="mx-auto max-w-screen-lg px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Thanh toán</h1>
      <TrackEvent name="begin_checkout" data={trackingOf(cart)?.begin_checkout} />
      {store.guest_checkout || me ? (
        <CheckoutForm
          provinces={provinces}
          initialQuote={initial}
          wallet={wallet}
          voucherCodes={cart.voucher_codes}
          contact={me ? { full_name: me.full_name ?? "", phone: me.phone ?? "", email: me.email ?? "" } : null}
        />
      ) : (
        <p>
          Cửa hàng yêu cầu đăng nhập để đặt hàng.{" "}
          <Link href="/tai-khoan/dang-nhap?quay-lai=/thanh-toan" className="underline">
            Đăng nhập
          </Link>
        </p>
      )}
    </div>
  );
}

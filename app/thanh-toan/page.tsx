import { getT, localHref } from "lib/i18n/server";
import { ShoppingBagIcon } from "@heroicons/react/24/outline";
import { CheckoutForm } from "components/checkout/checkout-form";
import { TrackEvent } from "components/tracking/track-event";
import { trackingOf } from "lib/catalog/tracking-data";
import { getCart } from "lib/vanishop/cart";
import { getProvinces, quote } from "lib/vanishop/checkout";
import { COUPON_CODE_PLUGIN, getWallet } from "lib/vanishop/coupons";
import { getMe } from "lib/vanishop/account";
import { getShipTo } from "lib/vanishop/market";
import { getStore, pluginSettings } from "lib/vanishop/store";
import Link from "components/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

/** Theo cookie của khách: không bao giờ dựng sẵn hay cache. */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Thanh toán|mua"), robots: { index: false } };
}

/** Thanh toán (cùng URL với Blade). Tổng tiền, phí giao, phương thức đều do Checkout API tính; trang chỉ thu thập đầu vào. */
export default async function CheckoutPage() {
  const t = await getT();
  const cart = await getCart();
  if (!cart || !cart.checkout_ready) redirect(await localHref("/gio-hang"));
  const shipTo = await getShipTo();
  const country = shipTo.current?.country ?? null;
  const [provinces, initial, store] = await Promise.all([
    getProvinces(),
    quote({ shipping_address: { country_code: country } }),
    getStore(),
  ]);
  if (!initial) redirect(await localHref("/gio-hang"));
  const wallet = pluginSettings(store, COUPON_CODE_PLUGIN) ? await getWallet() : null;
  const me = await getMe();
  return (
    <div className="bg-white">
      <header className="border-b border-neutral-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 lg:px-10">
          <Link href="/" className="text-xl font-semibold tracking-tight">
            {store.name}
          </Link>
          <Link href="/gio-hang" aria-label={t("Quay lại giỏ hàng")} title={t("Quay lại giỏ hàng")} className="p-2">
            <ShoppingBagIcon className="size-5" aria-hidden />
          </Link>
        </div>
      </header>
      <h1 className="sr-only">{t("Thanh toán|mua")}</h1>
      <TrackEvent name="begin_checkout" data={trackingOf("cart", cart)?.begin_checkout} />
      {store.guest_checkout || me ? (
        <CheckoutForm
          provinces={provinces}
          countries={shipTo.options}
          country={country ?? ""}
          initialQuote={initial}
          wallet={wallet}
          voucherCodes={cart.voucher_codes}
          contact={me ? { full_name: me.full_name ?? "", phone: me.phone ?? "", email: me.email ?? "" } : null}
        />
      ) : (
        <p className="mx-auto max-w-xl px-4 py-16 text-center">
          {t("Cửa hàng yêu cầu đăng nhập để đặt hàng.")}{" "}
          <Link href="/tai-khoan/dang-nhap?quay-lai=/thanh-toan" className="underline">
            {t("Đăng nhập")}
          </Link>
        </p>
      )}
    </div>
  );
}

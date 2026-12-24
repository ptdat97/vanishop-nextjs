import { getT, localHref } from "lib/i18n/server";
import { GuestWishlist } from "components/content/guest-wishlist";
import { customerToken } from "lib/vanishop/session";
import { getStore, pluginSettings } from "lib/vanishop/store";
import { WISHLIST_PLUGIN } from "lib/vanishop/wishlist";
import type { Metadata } from "next";
import Link from "components/link";
import { notFound, redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Sản phẩm yêu thích"), robots: { index: false } };
}

/** Yêu thích của khách vãng lai; đã đăng nhập → trang tài khoản (như Blade). Plugin tắt → 404. */
export default async function GuestWishlistPage() {
  const t = await getT();
  if (!pluginSettings(await getStore(), WISHLIST_PLUGIN)) notFound();
  if (await customerToken()) redirect(await localHref("/tai-khoan/yeu-thich"));
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-semibold">{t("Sản phẩm yêu thích")}</h1>
      <p className="mb-6 text-sm text-neutral-600">
        {t("Danh sách lưu trên trình duyệt này.")}{" "}
        <Link href="/tai-khoan/dang-nhap?quay-lai=%2Ftai-khoan%2Fyeu-thich" className="underline">
          {t("Đăng nhập")}
        </Link>{" "}
        {t("để giữ trên mọi thiết bị.")}
      </p>
      <GuestWishlist />
    </div>
  );
}

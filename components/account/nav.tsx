import { getT } from "lib/i18n/server";
import { logoutAction } from "app/actions/auth";
import { getStore } from "lib/vanishop/store";
import Link from "components/link";

const LINKS = [
  ["/tai-khoan", "Tổng quan"],
  ["/tai-khoan/don-hang", "Đơn hàng"],
  ["/tai-khoan/ho-so", "Hồ sơ"],
  ["/tai-khoan/dia-chi", "Địa chỉ"],
] as const;

/** Trang Next cho mục tài khoản của plugin (`<plugin>:<key>` của `store.account_pages`), cùng URL với Blade. */
export const PLUGIN_ACCOUNT_PAGES: Record<string, string> = {
  "vani.loyalty:loyalty": "/tai-khoan/diem-thuong",
  "vani.wishlist:wishlist": "/tai-khoan/yeu-thich",
  "vani.back-in-stock:back-in-stock": "/tai-khoan/bao-co-hang",
  "vani.coupon-code:vouchers": "/tai-khoan/ma-giam-gia",
};

/** Mục tài khoản của plugin đang bật mà Next có trang (G3 đóng ở Core 0.5.163); nhãn và thứ tự theo VaniShop. */
export async function pluginAccountPages(): Promise<{ href: string; label: string }[]> {
  return (await getStore()).account_pages.flatMap((page) => {
    const href = PLUGIN_ACCOUNT_PAGES[`${page.plugin}:${page.key}`];
    return href ? [{ href, label: page.label }] : [];
  });
}

/** Menu tài khoản (cùng URL với Blade): mục của Core rồi mục của plugin. */
export async function AccountNav() {
  const t = await getT();
  const plugins = await pluginAccountPages();
  return (
    <nav className="mb-6 flex flex-wrap items-center gap-4 border-b pb-3 text-sm">
      {[...LINKS.map(([href, label]) => ({ href, label: t(label) })), ...plugins].map(({ href, label }) => (
        <Link key={href} href={href} className="hover:underline">
          {label}
        </Link>
      ))}
      <form action={logoutAction} className="ml-auto">
        <button type="submit" className="text-neutral-500 hover:underline">
          {t("Đăng xuất")}
        </button>
      </form>
    </nav>
  );
}

/** Trang của plugin chỉ mở khi plugin đang bật và có mục tài khoản. */
export async function pluginPageEnabled(href: string): Promise<boolean> {
  return (await pluginAccountPages()).some((page) => page.href === href);
}

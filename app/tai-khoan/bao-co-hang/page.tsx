import { getLocale, getT } from "lib/i18n/server";
import { storeDate } from "lib/catalog/date";
import { AccountNav, pluginPageEnabled } from "components/account/nav";
import { WaitingCancel } from "components/account/waiting-cancel";
import { requireMe } from "lib/vanishop/account";
import { BACK_IN_STOCK_PLUGIN, getWaiting } from "lib/vanishop/back-in-stock";
import type { Metadata } from "next";
import Link from "components/link";
import { notFound } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Báo khi có hàng") };
}

/** Plugin `vani.back-in-stock`: sản phẩm khách đang chờ (`GET /x/vani-back-in-stock/subscriptions`), cùng URL với Blade. */
export default async function WaitingPage() {
  const t = await getT();
  const locale = await getLocale();
  if (!(await pluginPageEnabled("/tai-khoan/bao-co-hang"))) notFound();
  await requireMe("/tai-khoan/bao-co-hang");
  const items = (await getWaiting()) ?? [];
  return (
    <div data-plugin={BACK_IN_STOCK_PLUGIN}>
      <AccountNav />
      <h1 className="mb-4 text-2xl font-semibold">{t("Báo khi có hàng")}</h1>
      {items.length ? (
        <ul className="divide-y border-y">
          {items.map((item) => (
            <li key={item.id} className="flex items-start gap-4 py-4 text-sm">
              {item.product?.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.product.image_url} alt="" className="h-24 w-16 rounded object-cover" />
              ) : null}
              <div className="grid flex-1 gap-1">
                {item.product ? (
                  <Link href={`/san-pham/${item.product.slug}`} className="font-medium hover:underline">
                    {item.product.name}
                  </Link>
                ) : (
                  <span className="text-neutral-500">{t("Sản phẩm không còn bán")}</span>
                )}
                {item.variant_label ? <span className="text-neutral-500">{item.variant_label}</span> : null}
                <span className="text-xs text-neutral-500">
                  {item.notified_at
                    ? t("Đã báo có hàng ngày {date}", { date: storeDate(item.notified_at, locale) })
                    : t("Đang chờ từ ngày {date}", { date: storeDate(item.created_at, locale) })}
                </span>
              </div>
              {item.status === "waiting" ? <WaitingCancel id={item.id} /> : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-neutral-600">
          {t("Bạn chưa chờ sản phẩm nào. Chọn size đang hết hàng ở trang sản phẩm để nhận tin khi có hàng.")}
        </p>
      )}
    </div>
  );
}

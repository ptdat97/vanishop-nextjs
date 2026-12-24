import { getLocale, getT } from "lib/i18n/server";
import { storeDate } from "lib/catalog/date";
import { AccountNav } from "components/account/nav";
import { getOrders, requireMe } from "lib/vanishop/account";
import type { Metadata } from "next";
import Link from "components/link";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Đơn hàng của tôi") };
}

type Props = { searchParams: Promise<{ trang?: string }> };

export default async function AccountOrdersPage({ searchParams }: Props) {
  const t = await getT();
  const locale = await getLocale();
  await requireMe("/tai-khoan/don-hang");
  const page = Math.max(1, Number((await searchParams).trang ?? 1) || 1);
  const orders = await getOrders(page);
  const pages = Math.max(1, Math.ceil(orders.meta.total / orders.meta.per_page));
  return (
    <>
      <AccountNav />
      <h1 className="mb-4 text-2xl font-semibold">{t("Đơn hàng của tôi")}</h1>
      {orders.data.length ? (
        <table className="w-full text-sm">
          <thead className="text-left text-neutral-500">
            <tr>
              <th className="py-2">{t("Mã đơn")}</th>
              <th>{t("Ngày đặt")}</th>
              <th>{t("Trạng thái")}</th>
              <th className="text-right">{t("Tổng")}</th>
            </tr>
          </thead>
          <tbody className="divide-y border-y">
            {orders.data.map((order) => (
              <tr key={order.id}>
                <td className="py-2">
                  <Link href={`/tai-khoan/don-hang/${order.id}`} className="underline">
                    {order.number}
                  </Link>
                </td>
                <td>{order.placed_at ? storeDate(order.placed_at, locale) : "—"}</td>
                <td>{order.status.label}</td>
                <td className="text-right">{order.total?.formatted}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-neutral-600">{t("Bạn chưa có đơn hàng nào.")}</p>
      )}
      {pages > 1 ? (
        <nav className="mt-4 flex gap-3 text-sm" aria-label={t("Phân trang")}>
          {page > 1 ? <Link href={`?trang=${page - 1}`}>{t("← Trước")}</Link> : null}
          <span>{t("Trang {page}", { page: `${page}/${pages}` })}</span>
          {page < pages ? <Link href={`?trang=${page + 1}`}>{t("Sau →")}</Link> : null}
        </nav>
      ) : null}
    </>
  );
}

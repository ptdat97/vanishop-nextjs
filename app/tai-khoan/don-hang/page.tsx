import { storeDate } from "lib/catalog/date";
import { AccountNav } from "components/account/nav";
import { getOrders, requireMe } from "lib/vanishop/account";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Đơn hàng của tôi" };

type Props = { searchParams: Promise<{ trang?: string }> };

export default async function AccountOrdersPage({ searchParams }: Props) {
  await requireMe("/tai-khoan/don-hang");
  const page = Math.max(1, Number((await searchParams).trang ?? 1) || 1);
  const orders = await getOrders(page);
  const pages = Math.max(1, Math.ceil(orders.meta.total / orders.meta.per_page));
  return (
    <>
      <AccountNav />
      <h1 className="mb-4 text-2xl font-semibold">Đơn hàng của tôi</h1>
      {orders.data.length ? (
        <table className="w-full text-sm">
          <thead className="text-left text-neutral-500">
            <tr>
              <th className="py-2">Mã đơn</th>
              <th>Ngày đặt</th>
              <th>Trạng thái</th>
              <th className="text-right">Tổng</th>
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
                <td>{order.placed_at ? storeDate(order.placed_at) : "—"}</td>
                <td>{order.status.label}</td>
                <td className="text-right">{order.total?.formatted}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-neutral-600">Bạn chưa có đơn hàng nào.</p>
      )}
      {pages > 1 ? (
        <nav className="mt-4 flex gap-3 text-sm" aria-label="Trang">
          {page > 1 ? <Link href={`?trang=${page - 1}`}>← Trước</Link> : null}
          <span>
            Trang {page}/{pages}
          </span>
          {page < pages ? <Link href={`?trang=${page + 1}`}>Sau →</Link> : null}
        </nav>
      ) : null}
    </>
  );
}

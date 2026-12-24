import { getT } from "lib/i18n/server";
import { AccountNav } from "components/account/nav";
import { getOrders, requireMe } from "lib/vanishop/account";
import type { Metadata } from "next";
import Link from "components/link";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Tài khoản") };
}

export default async function AccountPage() {
  const t = await getT();
  const me = await requireMe("/tai-khoan");
  const orders = await getOrders(1);
  return (
    <>
      <AccountNav />
      <h1 className="mb-4 text-2xl font-semibold">{t("Xin chào, {name}", { name: me.full_name ?? me.email ?? me.phone ?? "" })}</h1>
      <section className="grid gap-2 text-sm">
        <h2 className="font-semibold">{t("Đơn gần đây")}</h2>
        {orders.data.length ? (
          <ul className="divide-y border-y">
            {orders.data.slice(0, 3).map((order) => (
              <li key={order.id} className="flex justify-between gap-4 py-2">
                <Link href={`/tai-khoan/don-hang/${order.id}`} className="underline">
                  {order.number}
                </Link>
                <span>{order.status.label}</span>
                <span>{order.total?.formatted}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-neutral-600">{t("Bạn chưa có đơn hàng nào.")}</p>
        )}
      </section>
    </>
  );
}

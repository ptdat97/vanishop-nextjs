import { AccountNav, pluginPageEnabled } from "components/account/nav";
import { WaitingCancel } from "components/account/waiting-cancel";
import { requireMe } from "lib/vanishop/account";
import { BACK_IN_STOCK_PLUGIN, getWaiting } from "lib/vanishop/back-in-stock";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Báo khi có hàng" };

/** `2026-12-24T…` (giờ cửa hàng) → `24/12/2026`, không đổi múi giờ. */
const day = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");

/** Plugin `vani.back-in-stock`: sản phẩm khách đang chờ (`GET /x/vani-back-in-stock/subscriptions`), cùng URL với Blade. */
export default async function WaitingPage() {
  if (!(await pluginPageEnabled("/tai-khoan/bao-co-hang"))) notFound();
  await requireMe("/tai-khoan/bao-co-hang");
  const items = (await getWaiting()) ?? [];
  return (
    <div data-plugin={BACK_IN_STOCK_PLUGIN}>
      <AccountNav />
      <h1 className="mb-4 text-2xl font-semibold">Báo khi có hàng</h1>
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
                  <span className="text-neutral-500">Sản phẩm không còn bán</span>
                )}
                {item.variant_label ? <span className="text-neutral-500">{item.variant_label}</span> : null}
                <span className="text-xs text-neutral-500">
                  {item.notified_at ? `Đã báo có hàng ngày ${day(item.notified_at)}` : `Đang chờ từ ngày ${day(item.created_at)}`}
                </span>
              </div>
              {item.status === "waiting" ? <WaitingCancel id={item.id} /> : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-neutral-600">
          Bạn chưa chờ sản phẩm nào. Chọn size đang hết hàng ở trang sản phẩm để nhận tin khi có hàng.
        </p>
      )}
    </div>
  );
}

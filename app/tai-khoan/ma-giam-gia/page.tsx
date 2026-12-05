import { AccountNav, pluginPageEnabled } from "components/account/nav";
import { requireMe } from "lib/vanishop/account";
import { COUPON_CODE_PLUGIN, getMyVouchers, type MyVoucher } from "lib/vanishop/coupons";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Mã giảm giá của tôi" };

/** Plugin `vani.coupon-code`: mã của khách (`GET /x/vani-coupon-code/mine`) — dùng được, đã dùng, hết hạn. */
export default async function MyVouchersPage() {
  if (!(await pluginPageEnabled("/tai-khoan/ma-giam-gia"))) notFound();
  await requireMe("/tai-khoan/ma-giam-gia");
  const vouchers = await getMyVouchers();
  return (
    <div data-plugin={COUPON_CODE_PLUGIN}>
      <AccountNav />
      <h1 className="mb-4 text-2xl font-semibold">Mã giảm giá của tôi</h1>
      <VoucherList title="Dùng được" items={vouchers?.usable ?? []} empty="Chưa có mã nào dùng được." />
      <VoucherList title="Đã dùng" items={vouchers?.used ?? []} muted />
      <VoucherList title="Hết hạn" items={vouchers?.expired ?? []} muted />
    </div>
  );
}

function VoucherList({ title, items, empty, muted = false }: { title: string; items: MyVoucher[]; empty?: string; muted?: boolean }) {
  if (!items.length && !empty) return null;
  return (
    <section className="mb-8 grid gap-2 text-sm">
      <h2 className="font-semibold">{title}</h2>
      {items.length ? (
        <ul className="grid gap-2 md:grid-cols-2">
          {items.map((voucher) => (
            <li key={voucher.code} className={`grid gap-1 rounded border p-3 ${muted ? "opacity-60" : ""}`}>
              <p className="font-medium">
                {voucher.title}
                {voucher.personal ? <span className="ml-2 rounded bg-neutral-100 px-1.5 text-xs">Của bạn</span> : null}
              </p>
              <p className="font-mono text-xs">{voucher.code}</p>
              {voucher.description ? <p className="text-neutral-600">{voucher.description}</p> : null}
              {voucher.conditions.length ? (
                <ul className="list-disc pl-4 text-xs text-neutral-500">
                  {voucher.conditions.map((condition) => (
                    <li key={condition}>{condition}</li>
                  ))}
                </ul>
              ) : null}
              <p className="text-xs text-neutral-500">
                {voucher.expires_at
                  ? `HSD: ${voucher.expires_at}` /* GAP-G43: chuỗi hiển thị sẵn, không phải ISO-8601 */
                  : "Không giới hạn thời gian"}
                {voucher.remaining !== null ? ` · Còn ${voucher.remaining} lượt` : ""}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-neutral-600">{empty}</p>
      )}
    </section>
  );
}

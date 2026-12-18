import { AccountNav, pluginPageEnabled } from "components/account/nav";
import { Pagination } from "components/catalog/filters";
import { pageParam } from "lib/catalog/page-param";
import { requireMe } from "lib/vanishop/account";
import { LOYALTY_PLUGIN, getLoyalty } from "lib/vanishop/loyalty";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Điểm thưởng" };

type Props = { searchParams: Promise<{ page?: string | string[] }> };

const number = (value: number) => value.toLocaleString("vi-VN");
/** Ngày theo chuỗi ISO giờ cửa hàng (không đổi theo múi giờ máy chủ Next). */
const day = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");

/** Plugin `vani.loyalty`: hạng, điểm, lịch sử (`GET /x/vani-loyalty/me`, `/me/ledger`), như trang Blade của plugin. */
export default async function LoyaltyPage({ searchParams }: Props) {
  if (!(await pluginPageEnabled("/tai-khoan/diem-thuong"))) notFound();
  await requireMe("/tai-khoan/diem-thuong");
  const page = pageParam((await searchParams).page);
  const loyalty = await getLoyalty(page);
  if (!loyalty) notFound();
  const { summary, ledger } = loyalty;
  const { rules } = summary;
  return (
    <div data-plugin={LOYALTY_PLUGIN} className="text-sm">
      <AccountNav />
      <h1 className="mb-4 text-2xl font-semibold">Điểm thưởng</h1>
      <dl className="grid gap-3 sm:grid-cols-3">
        <Stat label="Hạng thành viên" value={summary.tier?.name ?? "—"} />
        <Stat label="Điểm khả dụng" value={number(summary.available)} hint={`Trị giá ${summary.available_value.formatted}`} />
        <Stat label="Điểm chờ" value={number(summary.pending)} hint="Khả dụng khi đơn hoàn tất." />
      </dl>
      <div className="mt-4 grid gap-2">
        {summary.next_tier ? (
          <p>
            Chi tiêu thêm {summary.next_tier.remaining.formatted} để lên hạng {summary.next_tier.name}.
          </p>
        ) : null}
        <p className="text-neutral-600">Chi tiêu 12 tháng gần nhất: {summary.spend_12m.formatted}</p>
        {summary.expiring.map((lot) => (
          <p key={`${lot.expires_at}-${lot.points}`} className="text-amber-700">
            {number(lot.points)} điểm hết hạn ngày {day(lot.expires_at)}.
          </p>
        ))}
        <p className="text-xs text-neutral-500">
          Mỗi {rules.earn_unit.formatted} được 1 điểm (nhân hệ số hạng); 1 điểm trị giá {rules.point_value.formatted} khi thanh toán; điểm
          hết hạn sau {rules.expiry_months} tháng.
        </p>
      </div>

      <h2 className="mt-8 mb-2 font-semibold">Lịch sử điểm</h2>
      {ledger.data.length ? (
        <ul className="divide-y border-y">
          {ledger.data.map((entry) => (
            <li key={entry.id} className="flex justify-between gap-3 py-2">
              <span>
                <time dateTime={entry.created_at} className="text-neutral-500">
                  {day(entry.created_at)}
                </time>{" "}
                · {entry.label}
              </span>
              <span
                className={`font-medium tabular-nums ${entry.bucket === "pending" ? "text-neutral-500" : entry.points > 0 ? "text-emerald-700" : ""}`}
              >
                {entry.points > 0 ? "+" : "−"}
                {number(Math.abs(entry.points))}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-neutral-600">Chưa có giao dịch điểm.</p>
      )}
      <Pagination pathname="/tai-khoan/diem-thuong" params={{}} page={page} perPage={ledger.meta.per_page} total={ledger.meta.total} />
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg bg-neutral-100 p-4">
      <dt className="text-xs text-neutral-500">{label}</dt>
      <dd className="mt-1 text-lg font-medium tabular-nums">{value}</dd>
      {hint ? <dd className="text-xs text-neutral-500">{hint}</dd> : null}
    </div>
  );
}

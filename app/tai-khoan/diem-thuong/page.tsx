import { getLocale, getT } from "lib/i18n/server";
import { storeDate, storeNumber } from "lib/catalog/date";
import { AccountNav, pluginPageEnabled } from "components/account/nav";
import { Pagination } from "components/catalog/filters";
import { pageParam } from "lib/catalog/page-param";
import { requireMe } from "lib/vanishop/account";
import { LOYALTY_PLUGIN, getLoyalty } from "lib/vanishop/loyalty";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Điểm thưởng") };
}

type Props = { searchParams: Promise<{ page?: string | string[] }> };

/** Plugin `vani.loyalty`: hạng, điểm, lịch sử (`GET /x/vani-loyalty/me`, `/me/ledger`), như trang Blade của plugin. */
export default async function LoyaltyPage({ searchParams }: Props) {
  const t = await getT();
  const locale = await getLocale();
  const number = (value: number) => storeNumber(value, locale);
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
      <h1 className="mb-4 text-2xl font-semibold">{t("Điểm thưởng")}</h1>
      <dl className="grid gap-3 sm:grid-cols-3">
        <Stat label={t("Hạng thành viên")} value={summary.tier?.name ?? "—"} />
        <Stat
          label={t("Điểm khả dụng")}
          value={number(summary.available)}
          hint={t("Trị giá {formatted}", { formatted: summary.available_value.formatted })}
        />
        <Stat label={t("Điểm chờ")} value={number(summary.pending)} hint={t("Khả dụng khi đơn hoàn tất.")} />
      </dl>
      <div className="mt-4 grid gap-2">
        {summary.next_tier ? (
          <p>
            {t("Chi tiêu thêm {amount} để lên hạng {tier}.", {
              amount: summary.next_tier.remaining.formatted,
              tier: summary.next_tier.name,
            })}
          </p>
        ) : null}
        <p className="text-neutral-600">{t("Chi tiêu 12 tháng gần nhất: {amount}", { amount: summary.spend_12m.formatted })}</p>
        {summary.expiring.map((lot) => (
          <p key={`${lot.expires_at}-${lot.points}`} className="text-amber-700">
            {t("{points} điểm hết hạn ngày {date}.", { points: number(lot.points), date: storeDate(lot.expires_at, locale) })}
          </p>
        ))}
        <p className="text-xs text-neutral-500">
          {t("Mỗi {unit} được 1 điểm (nhân hệ số hạng); 1 điểm trị giá {value} khi thanh toán; điểm hết hạn sau {months} tháng.", {
            unit: rules.earn_unit.formatted,
            value: rules.point_value.formatted,
            months: rules.expiry_months,
          })}
        </p>
      </div>

      <h2 className="mt-8 mb-2 font-semibold">{t("Lịch sử điểm")}</h2>
      {ledger.data.length ? (
        <ul className="divide-y border-y">
          {ledger.data.map((entry) => (
            <li key={entry.id} className="flex justify-between gap-3 py-2">
              <span>
                <time dateTime={entry.created_at} className="text-neutral-500">
                  {storeDate(entry.created_at, locale)}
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
        <p className="text-neutral-600">{t("Chưa có giao dịch điểm.")}</p>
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

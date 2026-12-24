import { pageAlternates } from "lib/i18n/metadata";
import { getT } from "lib/i18n/server";
import { CampaignSection } from "components/content/campaign-section";
import { getCampaigns, type CampaignQuery } from "lib/vanishop/content";
import Link from "components/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Ưu đãi"), ...(await pageAlternates("/uu-dai")) };
}

/** Ưu đãi (plugin `vani.pricing-campaign`): chiến dịch đang và sắp chạy, kèm sản phẩm. `GET /x/vani-pricing-campaign/campaigns`. */
type Props = { searchParams: Promise<{ status?: string; sort?: string }> };

const STATUSES = [
  ["all", "Tất cả"],
  ["running", "Đang diễn ra"],
  ["upcoming", "Sắp diễn ra"],
] as const;
const SORTS = [
  ["default", "Mặc định"],
  ["ending_soon", "Sắp kết thúc"],
  ["low_stock", "Sắp hết hàng"],
] as const;

const href = (status: string, sort: string) => {
  const query = new URLSearchParams({ ...(status !== "all" ? { status } : {}), ...(sort !== "default" ? { sort } : {}) }).toString();
  return query ? `/uu-dai?${query}` : "/uu-dai";
};

export default async function CampaignsPage({ searchParams }: Props) {
  const t = await getT();
  const query = await searchParams;
  const status = STATUSES.some(([key]) => key === query.status && key !== "all") ? (query.status as CampaignQuery["status"]) : undefined;
  const sort = SORTS.some(([key]) => key === query.sort && key !== "default") ? (query.sort as CampaignQuery["sort"]) : undefined;
  const campaigns = await getCampaigns(status, sort);
  if (!campaigns) notFound();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">{t("Ưu đãi")}</h1>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 text-sm">
        <nav aria-label={t("Lọc chương trình")} className="flex gap-1">
          {STATUSES.map(([key, label]) => (
            <Link
              key={key}
              href={href(key, sort ?? "default")}
              aria-current={(status ?? "all") === key ? "page" : undefined}
              className="rounded px-3 py-1.5 hover:bg-neutral-100 aria-[current=page]:bg-black aria-[current=page]:text-white"
            >
              {t(label)}
            </Link>
          ))}
        </nav>
        <nav aria-label={t("Sắp xếp")} className="flex gap-3">
          {SORTS.map(([key, label]) => (
            <Link
              key={key}
              href={href(status ?? "all", key)}
              aria-current={(sort ?? "default") === key ? "page" : undefined}
              className="text-neutral-500 aria-[current=page]:font-medium aria-[current=page]:text-black"
            >
              {t(label)}
            </Link>
          ))}
        </nav>
      </div>
      {campaigns.length === 0 ? <p className="text-neutral-600">{t("Hiện chưa có chương trình ưu đãi.")}</p> : null}
      {campaigns.map((campaign) => (
        <div key={campaign.id} className="mb-12">
          <CampaignSection campaign={campaign} />
        </div>
      ))}
    </div>
  );
}

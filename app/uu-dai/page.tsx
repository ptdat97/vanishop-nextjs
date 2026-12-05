import { Countdown } from "components/content/countdown";
import { ProductGrid } from "components/product/product-card";
import { getCampaigns, type CampaignQuery } from "lib/vanishop/content";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Ưu đãi", alternates: { canonical: "/uu-dai" } };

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
  const query = await searchParams;
  const status = STATUSES.some(([key]) => key === query.status && key !== "all") ? (query.status as CampaignQuery["status"]) : undefined;
  const sort = SORTS.some(([key]) => key === query.sort && key !== "default") ? (query.sort as CampaignQuery["sort"]) : undefined;
  const campaigns = await getCampaigns(status, sort);
  if (!campaigns) notFound();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Ưu đãi</h1>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 text-sm">
        <nav aria-label="Lọc chương trình" className="flex gap-1">
          {STATUSES.map(([key, label]) => (
            <Link
              key={key}
              href={href(key, sort ?? "default")}
              aria-current={(status ?? "all") === key ? "page" : undefined}
              className="rounded px-3 py-1.5 hover:bg-neutral-100 aria-[current=page]:bg-black aria-[current=page]:text-white"
            >
              {label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Sắp xếp" className="flex gap-3">
          {SORTS.map(([key, label]) => (
            <Link
              key={key}
              href={href(status ?? "all", key)}
              aria-current={(sort ?? "default") === key ? "page" : undefined}
              className="text-neutral-500 aria-[current=page]:font-medium aria-[current=page]:text-black"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
      {campaigns.length === 0 ? <p className="text-neutral-600">Hiện chưa có chương trình ưu đãi.</p> : null}
      {campaigns.map((campaign) => {
        const until = campaign.running ? campaign.ends_at : campaign.starts_at;
        return (
          <section key={campaign.id} className="mb-12 grid gap-4" data-campaign={campaign.id}>
            {campaign.banner_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={campaign.banner_url} alt="" loading="lazy" className="w-full rounded-lg object-cover" />
            ) : null}
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-2xl font-medium" style={campaign.accent_color ? { color: campaign.accent_color } : undefined}>
                {campaign.label}
              </h2>
              {campaign.show_countdown && until ? (
                <p className="text-sm">
                  {campaign.running ? "Kết thúc sau " : "Bắt đầu sau "}
                  <Countdown at={until} />
                </p>
              ) : null}
            </div>
            {campaign.show_stock && campaign.limit ? (
              <p className="text-sm text-neutral-600">
                Còn {campaign.remaining}/{campaign.limit} suất
              </p>
            ) : null}
            {/* HTML an toàn do plugin dựng sẵn (G40 đóng ở vani.pricing-campaign 0.1.15) — cùng chuỗi trang Ưu đãi Blade. */}
            {campaign.content_html ? (
              <div className="prose prose-sm max-w-none text-neutral-600" dangerouslySetInnerHTML={{ __html: campaign.content_html }} />
            ) : null}
            {campaign.products.length ? <ProductGrid products={campaign.products} /> : null}
          </section>
        );
      })}
    </div>
  );
}

import { Countdown } from "components/content/countdown";
import { ProductGrid } from "components/product/product-card";
import { getCampaigns } from "lib/vanishop/content";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Ưu đãi", alternates: { canonical: "/uu-dai" } };

/** Ưu đãi (plugin `vani.pricing-campaign`): chiến dịch đang và sắp chạy, kèm sản phẩm. `GET /x/vani-pricing-campaign/campaigns`. */
export default async function CampaignsPage() {
  const campaigns = await getCampaigns();
  if (!campaigns) notFound();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-8 text-2xl font-semibold">Ưu đãi</h1>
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
            {/* GAP-G40: `content` là markdown thô (Blade tự chuyển sang HTML); chưa có `content_html` → in dạng chữ. */}
            {campaign.content ? <p className="text-sm whitespace-pre-line text-neutral-600">{campaign.content}</p> : null}
            {campaign.products.length ? <ProductGrid products={campaign.products} /> : null}
          </section>
        );
      })}
    </div>
  );
}

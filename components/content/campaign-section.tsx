import { getT } from "lib/i18n/server";
import { Countdown } from "components/content/countdown";
import { ResponsiveImage } from "components/content/responsive-image";
import { ProductGrid } from "components/product/product-card";
import type { Campaign } from "lib/vanishop/content";

/** Một chiến dịch giá (`vani.pricing-campaign`): banner, đếm ngược, suất còn lại, nội dung, sản phẩm — trang Ưu đãi và khối trang chủ. */
export async function CampaignSection({ campaign, heading: Heading = "h2" }: { campaign: Campaign; heading?: "h2" | "h3" }) {
  const t = await getT();
  const until = campaign.running ? campaign.ends_at : campaign.starts_at;
  return (
    <section className="grid gap-4" data-campaign={campaign.id}>
      {campaign.banner_url ? (
        <ResponsiveImage
          image={campaign.responsive_image}
          src={campaign.banner_url}
          alt=""
          srcSet={campaign.responsive_image?.desktop.srcset}
          sizes="(min-width: 1280px) 1280px, 100vw"
          loading="lazy"
          className="w-full rounded-lg object-cover"
        />
      ) : null}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <Heading className="text-2xl font-medium" style={campaign.accent_color ? { color: campaign.accent_color } : undefined}>
          {campaign.label}
        </Heading>
        {campaign.show_countdown && until ? (
          <p className="text-sm">
            {campaign.running ? t("Kết thúc sau ") : t("Bắt đầu sau ")}
            <Countdown at={until} />
          </p>
        ) : null}
      </div>
      {campaign.show_stock && campaign.limit ? (
        <p className="text-sm text-neutral-600">
          {t("Còn {remaining}/{limit} suất", { remaining: campaign.remaining ?? 0, limit: campaign.limit })}
        </p>
      ) : null}
      {/* HTML an toàn do plugin dựng sẵn (G40 đóng ở vani.pricing-campaign 0.1.15) — cùng chuỗi trang Ưu đãi Blade. */}
      {campaign.content_html ? (
        <div className="prose prose-sm max-w-none text-neutral-600" dangerouslySetInnerHTML={{ __html: campaign.content_html }} />
      ) : null}
      {campaign.products.length ? <ProductGrid products={campaign.products} /> : null}
    </section>
  );
}

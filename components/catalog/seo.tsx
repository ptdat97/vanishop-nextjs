import type { components } from "lib/vanishop/generated/storefront";
import { toStorefrontHref } from "lib/vanishop/links";
import type { Metadata } from "next";

export type Seo = components["schemas"]["seo.v1"];

/**
 * SEO dựng sẵn của VaniShop (`seo`, 0.5.166) — cùng nguồn với trang Blade: tiêu đề/mô tả/ảnh đã có dự phòng, các khối
 * JSON-LD in nguyên, breadcrumb có Trang chủ. Next chỉ thêm phần thuộc định tuyến của mình (canonical, hreflang).
 */
export function seoMetadata(seo: Seo, extra: Metadata = {}): Metadata {
  const description = seo.description ?? undefined;
  return {
    title: seo.title,
    description,
    ...extra,
    openGraph: { title: seo.title, description, images: seo.image ? [seo.image] : undefined, ...extra.openGraph },
  };
}

/** Các khối JSON-LD của trang (chuỗi VaniShop đã thoát `<`, `&` để in trong `<script>`). */
export function SeoJsonLd({ seo }: { seo: Seo }) {
  return seo.json_ld.map((block, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: block }} />);
}

/** Breadcrumb của `seo.breadcrumb`: URL storefront → đường dẫn trong Next; mục cuối là trang hiện tại. */
export function seoCrumbs(seo: Seo): { name: string; href?: string }[] {
  return seo.breadcrumb.map((item) => ({ name: item.label, href: toStorefrontHref(item.url) ?? undefined }));
}

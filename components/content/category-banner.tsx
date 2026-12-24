import type { CategoryBanner } from "lib/vanishop/content";
import { toStorefrontHref } from "lib/vanishop/links";
import Link from "components/link";

/**
 * Banner đầu trang danh mục (`vani.store-contents`, như `banner.blade.php`): ảnh desktop/mobile, tiêu đề, nội dung HTML
 * VaniShop đã làm sạch, nút. Ảnh mobile thiếu thì VaniShop đã thay bằng ảnh desktop.
 */
export function CategoryBannerView({ banner }: { banner: CategoryBanner }) {
  const overlay = banner.desktop !== null;
  return (
    <section className="relative mb-6 overflow-hidden rounded-lg bg-neutral-100" data-plugin="vani.store-contents">
      {banner.desktop ? (
        <picture>
          {banner.mobile ? (
            <source media="(max-width: 767px)" srcSet={banner.responsive_image?.mobile?.srcset || banner.mobile} sizes="100vw" />
          ) : null}
          <source media="(min-width: 1280px)" srcSet={banner.desktop} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={banner.desktop}
            alt={banner.title ?? ""}
            srcSet={banner.desktop_srcset ?? undefined}
            sizes={banner.desktop_srcset ? "(min-width: 96rem) 86rem, (min-width: 80rem) 71rem, 100vw" : undefined}
            fetchPriority="high"
            className="h-48 w-full object-cover md:h-72"
          />
        </picture>
      ) : null}
      {banner.title || banner.html || banner.button_url ? (
        <div className={overlay ? "absolute inset-0 flex flex-col justify-center bg-black/30 p-6 text-white" : "p-6"}>
          {banner.title ? <h2 className="text-2xl font-semibold">{banner.title}</h2> : null}
          {banner.html ? <div className="prose mt-2 max-w-xl" dangerouslySetInnerHTML={{ __html: banner.html }} /> : null}
          {banner.button_url ? (
            <Link
              href={toStorefrontHref(banner.button_url) ?? banner.button_url}
              className="mt-4 inline-block w-fit rounded bg-black px-4 py-2 text-sm font-medium text-white"
            >
              {banner.button_text}
            </Link>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

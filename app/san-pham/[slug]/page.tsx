import { PageLocales } from "components/layout/page-locales";
import { storeNumber } from "lib/catalog/date";
import { slugAlternates, slugPaths } from "lib/i18n/metadata";
import { getLocale, getT } from "lib/i18n/server";
import { Breadcrumb } from "components/catalog/breadcrumb";
import { BundleCard } from "components/content/bundle-card";
import { SeoJsonLd, seoCrumbs, seoMetadata } from "components/catalog/seo";
import { ProductGrid } from "components/product/product-card";
import { ProductView, type PdpProduct } from "components/product/product-view";
import { RecentlyViewed } from "components/product/recently-viewed";
import { ViewBeacon } from "components/product/view-beacon";
import { TrackEvent } from "components/tracking/track-event";
import { trackingOf } from "lib/catalog/tracking-data";
import { WishlistButton } from "components/product/wishlist-button";
import { WISHLIST_PLUGIN } from "lib/vanishop/wishlist";
import type { SearchParams } from "lib/catalog/listing-params";
import { SUGGESTED } from "lib/catalog/screens";
import { foundData, resolvePage } from "lib/catalog/lookup";
import { getProduct, listProducts } from "lib/vanishop/catalog";
import { LOYALTY_PLUGIN, estimatedPoints } from "lib/vanishop/loyalty";
import Link from "components/link";
import { getProductBundles } from "lib/vanishop/content";
import { contactChannels } from "lib/vanishop/back-in-stock";
import { getShipTo } from "lib/vanishop/market";
import { getStore, pluginSettings } from "lib/vanishop/store";
import type { Metadata } from "next";
import { Fragment } from "react";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const result = await getProduct((await params).slug);
  if (result?.kind === "discontinued") return { title: result.name, robots: { index: false } };
  const product = foundData(result);
  if (!product) return {};
  return seoMetadata(product.seo, { ...(await slugAlternates("/san-pham", product)), openGraph: { type: "website" } });
}

/**
 * Trang sản phẩm. Slug cũ → chuyển hướng vĩnh viễn (giữ `?sku=`); ngừng bán → trang gợi ý cùng danh mục, noindex
 * (Blade trả 410; trang App Router không đặt được mã 410 nên dùng noindex — giới hạn của Next, không phải gap API).
 */
export default async function ProductPage({ params, searchParams }: Props) {
  const [t, locale] = [await getT(), await getLocale()];
  const { slug } = await params;
  const query = await searchParams;
  const result = await resolvePage(slug, await getProduct(slug), (current) => `/san-pham/${current}`, query);
  if (result.kind === "discontinued") return <Discontinued name={result.name} categorySlug={result.categorySlug} />;
  const product = result.data;
  const sku = query.sku;
  const [store, bundles, shipTo] = await Promise.all([getStore(), getProductBundles(product.id), getShipTo()]);
  const specs = (product.attributes ?? []).filter((spec) => spec.value_label !== null);
  const points = estimatedPoints(product);

  return (
    <div className="mx-auto max-w-screen-2xl px-4 py-6">
      <Breadcrumb items={seoCrumbs(product.seo)} />
      <ProductView
        product={product as PdpProduct}
        sku={typeof sku === "string" ? sku : undefined}
        shipTo={shipTo.options.length > 1 ? (shipTo.current?.label ?? null) : null}
        backInStock={contactChannels(store)}
      />
      {points ? (
        <p className="mt-4 text-sm text-emerald-700" data-plugin={LOYALTY_PLUGIN}>
          {t("Tích từ {points} điểm khi mua sản phẩm này.", { points: storeNumber(points, locale) })}
        </p>
      ) : null}
      <PageLocales paths={slugPaths("/san-pham", product)} />
      <ViewBeacon productId={product.id} />
      <TrackEvent name="view_item" data={trackingOf("product", product)?.view_item} />
      {pluginSettings(store, WISHLIST_PLUGIN) ? (
        <div className="mt-4">
          <WishlistButton productId={product.id} />
        </div>
      ) : null}

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        {product.description_html || product.description ? (
          <section>
            <h2 className="mb-2 text-lg font-semibold">{t("Mô tả")}</h2>
            <RichProductText html={product.description_html} text={product.description} />
          </section>
        ) : null}
        <div className="grid content-start gap-8">
          {specs.length ? (
            <section>
              <h2 className="mb-2 text-lg font-semibold">{t("Thông số")}</h2>
              <dl className="grid grid-cols-[2fr_3fr] gap-x-4 gap-y-2 text-sm">
                {specs.map((spec) => (
                  <Fragment key={spec.code}>
                    <dt className="text-neutral-500">{spec.name ?? spec.code}</dt>
                    <dd>{spec.value_label}</dd>
                  </Fragment>
                ))}
              </dl>
            </section>
          ) : null}
          {product.care_instructions_html || product.care_instructions ? (
            <section>
              <h2 className="mb-2 text-lg font-semibold">{t("Hướng dẫn bảo quản")}</h2>
              <RichProductText html={product.care_instructions_html} text={product.care_instructions} />
            </section>
          ) : null}
        </div>
      </div>

      {product.videos?.length ? (
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-semibold">{t("Video")}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {product.videos.map((video) => (
              <iframe
                key={video.id}
                src={video.embed_url}
                title={video.title ?? product.name ?? "Video"}
                loading="lazy"
                allowFullScreen
                className="aspect-video w-full rounded-lg"
              />
            ))}
          </div>
        </section>
      ) : null}

      {bundles?.length ? (
        <section className="mt-12 grid gap-4" data-plugin="vani.bundles">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold">{t("Mua trọn bộ")}</h2>
            <Link href="/combo" className="text-sm underline">
              {t("Xem tất cả combo")}
            </Link>
          </div>
          {bundles.map((bundle) => (
            <BundleCard key={bundle.id} bundle={bundle} heading="h3" />
          ))}
        </section>
      ) : null}

      {product.links?.map((group) => (
        <section key={group.code} className="mt-12">
          <h2 className="mb-4 text-lg font-semibold">{group.name ?? t("Sản phẩm liên quan")}</h2>
          <ProductGrid products={group.products.slice(0, SUGGESTED)} />
        </section>
      ))}

      {pluginSettings(store, "vani.recently-viewed") ? <RecentlyViewed productId={product.id} /> : null}

      <SeoJsonLd seo={product.seo} />
    </div>
  );
}

/** Sản phẩm ngừng bán (`storefront.product_discontinued`): gợi ý cùng danh mục để khách mua tiếp, như trang Blade. */
async function Discontinued({ name, categorySlug }: { name: string; categorySlug: string | null }) {
  const t = await getT();
  const suggested = (await listProducts({ ...(categorySlug ? { category: categorySlug } : {}), per_page: SUGGESTED })).data;
  return (
    <div className="mx-auto max-w-screen-2xl px-4 py-10">
      <h1 className="text-2xl font-semibold">{t("Sản phẩm đã ngừng bán")}</h1>
      <p className="mt-2 text-neutral-600">{name ? t("“{name}” không còn được bán.", { name }) : t("Sản phẩm này không còn được bán.")}</p>
      {categorySlug ? (
        <Link href={`/danh-muc/${categorySlug}`} className="mt-4 inline-block underline">
          {t("Xem các sản phẩm cùng danh mục")}
        </Link>
      ) : null}
      {suggested.length ? (
        <section className="mt-10">
          <h2 className="mb-4 text-lg font-semibold">{t("Có thể bạn thích")}</h2>
          <ProductGrid products={suggested} />
        </section>
      ) : null}
    </div>
  );
}

// VaniShop's RichText contract sanitizes these fields before publishing them.
function RichProductText({ html, text }: { html?: string; text?: string | null }) {
  return html ? (
    <div className="prose prose-sm max-w-none text-neutral-700" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <p className="text-sm whitespace-pre-line text-neutral-700">{text}</p>
  );
}

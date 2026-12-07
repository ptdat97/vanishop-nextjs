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
import { getProduct, listProducts, type ProductDetail } from "lib/vanishop/catalog";
import Link from "next/link";
import { getProductBundles } from "lib/vanishop/content";
import { freeShippingThreshold, getStore, pluginSettings } from "lib/vanishop/store";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const result = await getProduct((await params).slug);
  if (result?.kind === "discontinued") return { title: result.name, robots: { index: false } };
  const product = foundData(result);
  if (!product) return {};
  const languages = Object.fromEntries(Object.entries(product.slugs).map(([locale, slug]) => [locale, `/san-pham/${slug}`]));
  return seoMetadata(product.seo, { alternates: { canonical: `/san-pham/${product.slug}`, languages }, openGraph: { type: "website" } });
}

/**
 * Trang sản phẩm. Slug cũ → chuyển hướng vĩnh viễn (giữ `?sku=`); ngừng bán → trang gợi ý cùng danh mục, noindex
 * (Blade trả 410; trang App Router không đặt được mã 410 nên dùng noindex — giới hạn của Next, không phải gap API).
 */
export default async function ProductPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const result = resolvePage(await getProduct(slug), (current) => `/san-pham/${current}`, query);
  if (result.kind === "discontinued") return <Discontinued name={result.name} categorySlug={result.categorySlug} />;
  const product = result.data;
  const sku = query.sku;
  const [related, store, bundles] = await Promise.all([relatedProducts(product), getStore(), getProductBundles(product.id)]);
  const freeShipping = freeShippingThreshold(store);

  return (
    <div className="mx-auto max-w-screen-2xl px-4 py-6">
      <Breadcrumb items={seoCrumbs(product.seo)} />
      <ProductView product={product as PdpProduct} sku={typeof sku === "string" ? sku : undefined} />
      <ViewBeacon productId={product.id} />
      <TrackEvent name="view_item" data={trackingOf(product)?.view_item} />
      {freeShipping ? (
        <p className="mt-3 text-sm text-neutral-600" data-plugin="vani.shipping-flat-rate">
          Miễn phí vận chuyển cho đơn từ {freeShipping}
        </p>
      ) : null}
      {pluginSettings(store, WISHLIST_PLUGIN) ? (
        <div className="mt-4">
          <WishlistButton productId={product.id} />
        </div>
      ) : null}

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        {(product.description_html || product.description) ? (
          <section>
            <h2 className="mb-2 text-lg font-semibold">Mô tả</h2>
            <RichProductText html={product.description_html} text={product.description} />
          </section>
        ) : null}
        <div className="grid content-start gap-8">
          {product.attributes?.length ? (
            <section>
              <h2 className="mb-2 text-lg font-semibold">Thông số</h2>
              <ul className="text-sm text-neutral-700">
                {product.attributes.map((a) => (
                  <li key={a.code}>{a.name ?? a.code}</li>
                ))}
              </ul>
            </section>
          ) : null}
          {(product.care_instructions_html || product.care_instructions) ? (
            <section>
              <h2 className="mb-2 text-lg font-semibold">Hướng dẫn bảo quản</h2>
              <RichProductText html={product.care_instructions_html} text={product.care_instructions} />
            </section>
          ) : null}
        </div>
      </div>

      {product.videos?.length ? (
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-semibold">Video</h2>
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
            <h2 className="text-lg font-semibold">Mua trọn bộ</h2>
            <Link href="/combo" className="text-sm underline">
              Xem tất cả combo
            </Link>
          </div>
          {bundles.map((bundle) => (
            <BundleCard key={bundle.id} bundle={bundle} heading="h3" />
          ))}
        </section>
      ) : null}

      {related.map((group) => (
        <section key={group.code} className="mt-12">
          <h2 className="mb-4 text-lg font-semibold">{group.name}</h2>
          <ProductGrid products={group.products} />
        </section>
      ))}

      {pluginSettings(store, "vani.recently-viewed") ? <RecentlyViewed productId={product.id} /> : null}

      <SeoJsonLd seo={product.seo} />
    </div>
  );
}

/** Sản phẩm ngừng bán (`storefront.product_discontinued`): gợi ý cùng danh mục để khách mua tiếp, như trang Blade. */
async function Discontinued({ name, categorySlug }: { name: string; categorySlug: string | null }) {
  const suggested = (await listProducts({ ...(categorySlug ? { category: categorySlug } : {}), per_page: SUGGESTED })).data;
  return (
    <div className="mx-auto max-w-screen-2xl px-4 py-10">
      <h1 className="text-2xl font-semibold">Sản phẩm đã ngừng bán</h1>
      <p className="mt-2 text-neutral-600">{name ? `“${name}” không còn được bán.` : "Sản phẩm này không còn được bán."}</p>
      {categorySlug ? (
        <Link href={`/danh-muc/${categorySlug}`} className="mt-4 inline-block underline">
          Xem các sản phẩm cùng danh mục
        </Link>
      ) : null}
      {suggested.length ? (
        <section className="mt-10">
          <h2 className="mb-4 text-lg font-semibold">Có thể bạn thích</h2>
          <ProductGrid products={suggested} />
        </section>
      ) : null}
    </div>
  );
}

/** Nhóm liên kết (`links[]`) → thẻ sản phẩm qua `/products?ids=` (giữ thứ tự biên tập). */
async function relatedProducts(product: ProductDetail) {
  const groups = (product.links ?? []).filter((l) => l.product_ids.length > 0);
  return Promise.all(
    groups.map(async (group) => {
      const ids = group.product_ids.slice(0, 12);
      const list = await listProducts({ ids: ids.join(","), per_page: ids.length });
      const byId = new Map(list.data.map((p) => [p.id, p]));
      return {
        code: group.code,
        name: group.name ?? "Sản phẩm liên quan",
        products: ids.map((id) => byId.get(id)).filter((p) => p !== undefined),
      };
    }),
  ).then((all) => all.filter((g) => g.products.length > 0));
}


// VaniShop's RichText contract sanitizes these fields before publishing them.
function RichProductText({ html, text }: { html?: string; text?: string | null }) {
  return html ? (
    <div className="prose prose-sm max-w-none text-neutral-700" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <p className="text-sm whitespace-pre-line text-neutral-700">{text}</p>
  );
}

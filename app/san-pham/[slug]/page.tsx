import { Breadcrumb } from "components/catalog/breadcrumb";
import { ProductGrid } from "components/product/product-card";
import { ProductView, type PdpProduct } from "components/product/product-view";
import { RecentlyViewed } from "components/product/recently-viewed";
import { ViewBeacon } from "components/product/view-beacon";
import { WishlistButton } from "components/product/wishlist-button";
import { WISHLIST_PLUGIN } from "lib/vanishop/wishlist";
import type { SearchParams } from "lib/catalog/listing-params";
import { foundData, resolvePage } from "lib/catalog/lookup";
import { getProduct, listProducts, type ProductDetail } from "lib/vanishop/catalog";
import Link from "next/link";
import { storefrontOrigin } from "lib/vanishop/config";
import { getStore, pluginSettings } from "lib/vanishop/store";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const result = await getProduct((await params).slug);
  if (result?.kind === "discontinued") return { title: result.name, robots: { index: false } };
  const product = foundData(result);
  if (!product) return {};
  const name = product.name ?? product.slug;
  const languages = Object.fromEntries(Object.entries(product.slugs).map(([locale, slug]) => [locale, `/san-pham/${slug}`]));
  return {
    title: product.meta_title ?? name,
    description: product.meta_description ?? product.description?.slice(0, 160) ?? undefined,
    alternates: { canonical: `/san-pham/${product.slug}`, languages },
    openGraph: { title: name, images: product.image_url ? [product.image_url] : undefined, type: "website" },
  };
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
  const origin = storefrontOrigin();

  const crumbs = [
    { name: "Trang chủ", href: "/" },
    ...product.breadcrumb.map((c) => ({ name: c.name ?? c.slug, href: `/danh-muc/${c.slug}` })),
    { name: product.name ?? product.slug },
  ];
  const [related, store] = await Promise.all([relatedProducts(product), getStore()]);

  return (
    <div className="mx-auto max-w-screen-2xl px-4 py-6">
      <Breadcrumb items={crumbs} origin={origin} />
      <ProductView product={product as PdpProduct} sku={typeof sku === "string" ? sku : undefined} />
      <ViewBeacon productId={product.id} />
      {pluginSettings(store, WISHLIST_PLUGIN) ? (
        <div className="mt-4">
          <WishlistButton productId={product.id} />
        </div>
      ) : null}

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        {product.description ? (
          <section>
            <h2 className="mb-2 text-lg font-semibold">Mô tả</h2>
            <p className="text-sm whitespace-pre-line text-neutral-700">{product.description}</p>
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
          {product.care_instructions ? (
            <section>
              <h2 className="mb-2 text-lg font-semibold">Hướng dẫn bảo quản</h2>
              <p className="text-sm whitespace-pre-line text-neutral-700">{product.care_instructions}</p>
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

      {related.map((group) => (
        <section key={group.code} className="mt-12">
          <h2 className="mb-4 text-lg font-semibold">{group.name}</h2>
          <ProductGrid products={group.products} />
        </section>
      ))}

      {pluginSettings(store, "vani.recently-viewed") ? <RecentlyViewed productId={product.id} /> : null}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(product, origin) }} />
    </div>
  );
}

/** Sản phẩm ngừng bán (`storefront.product_discontinued`): gợi ý cùng danh mục để khách mua tiếp, như trang Blade. */
async function Discontinued({ name, categorySlug }: { name: string; categorySlug: string | null }) {
  const suggested = (await listProducts({ ...(categorySlug ? { category: categorySlug } : {}), per_page: 8 })).data;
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

function jsonLd(product: ProductDetail, origin: string): string {
  const offers = product.price_hidden
    ? undefined
    : product.variants
        .filter((v) => v.is_active && v.price)
        .map((v) => ({
          "@type": "Offer",
          sku: v.sku,
          price: majorUnits(v.price!.amount.amount, v.price!.amount.currency),
          priceCurrency: v.price!.amount.currency,
          availability: v.availability === "out_of_stock" ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
          url: `${origin}/san-pham/${product.slug}?sku=${encodeURIComponent(v.sku)}`,
        }));
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.product_code,
    description: product.description ?? undefined,
    image: product.media.gallery.filter((m) => m.kind !== "video").map((m) => m.url),
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    offers,
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Tiền của API ở đơn vị nhỏ nhất (api.md §2); schema.org cần số thập phân theo đơn vị chính. */
function majorUnits(amount: number, currency: string): string {
  const digits = new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 0;
  return (amount / 10 ** digits).toFixed(digits);
}

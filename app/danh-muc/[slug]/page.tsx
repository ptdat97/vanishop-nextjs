import { PageLocales } from "components/layout/page-locales";
import { slugAlternates, slugPaths } from "lib/i18n/metadata";
import { pageParam } from "lib/catalog/page-param";
import { Breadcrumb } from "components/catalog/breadcrumb";
import { SeoJsonLd, seoCrumbs, seoMetadata } from "components/catalog/seo";
import { Listing } from "components/catalog/listing";
import { CategoryBannerView } from "components/content/category-banner";
import type { SearchParams } from "lib/catalog/listing-params";
import { foundData, resolvePage } from "lib/catalog/lookup";
import { getCategory } from "lib/vanishop/catalog";
import { catalogBanner } from "lib/vanishop/content";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const category = foundData(await getCategory((await params).slug));
  if (!category) return {};
  return category.seo ? seoMetadata(category.seo, await slugAlternates("/danh-muc", category, pageParam((await searchParams).page))) : {};
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const result = await resolvePage(slug, await getCategory(slug), (current) => `/danh-muc/${current}`, query);
  if (result.kind !== "found") return null;
  const category = result.data;
  const banner = catalogBanner(category);
  return (
    <Listing
      pathname={`/danh-muc/${category.slug}`}
      params={query}
      scope={{ category: category.slug }}
      listName={category.name ?? category.slug}
      header={
        <>
          <PageLocales paths={slugPaths("/danh-muc", category)} />
          {category.seo ? (
            <>
              <Breadcrumb items={seoCrumbs(category.seo)} />
              <SeoJsonLd seo={category.seo} />
            </>
          ) : null}
          {banner ? <CategoryBannerView banner={banner} /> : null}
          <h1 className="text-2xl font-semibold">{category.name}</h1>
          {category.description ? <p className="mt-2 max-w-2xl text-neutral-600">{category.description}</p> : null}
        </>
      }
    />
  );
}

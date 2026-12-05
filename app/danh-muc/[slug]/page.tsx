import { Breadcrumb } from "components/catalog/breadcrumb";
import { SeoJsonLd, seoCrumbs, seoMetadata } from "components/catalog/seo";
import { Listing } from "components/catalog/listing";
import { CategoryBannerView } from "components/content/category-banner";
import type { SearchParams } from "lib/catalog/listing-params";
import { foundData, resolvePage } from "lib/catalog/lookup";
import { getCategory } from "lib/vanishop/catalog";
import { getCategoryBanner } from "lib/vanishop/content";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = foundData(await getCategory((await params).slug));
  if (!category) return {};
  return category.seo ? seoMetadata(category.seo, { alternates: { canonical: `/danh-muc/${category.slug}` } }) : {};
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const result = resolvePage(await getCategory(slug), (current) => `/danh-muc/${current}`, query);
  if (result.kind !== "found") return null;
  const category = result.data;
  const banner = await getCategoryBanner(category.id);
  return (
    <Listing
      pathname={`/danh-muc/${category.slug}`}
      params={query}
      scope={{ category: category.slug }}
      listName={category.name ?? category.slug}
      header={
        <>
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

import { pageAlternates } from "lib/i18n/metadata";
import { pageParam } from "lib/catalog/page-param";
import { Breadcrumb } from "components/catalog/breadcrumb";
import { SeoJsonLd, seoCrumbs, seoMetadata } from "components/catalog/seo";
import { Listing } from "components/catalog/listing";
import type { SearchParams } from "lib/catalog/listing-params";
import { foundData, resolvePage } from "lib/catalog/lookup";
import { getBrand } from "lib/vanishop/catalog";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const brand = foundData(await getBrand((await params).slug));
  if (!brand) return {};
  return brand.seo ? seoMetadata(brand.seo, await pageAlternates(`/thuong-hieu/${brand.slug}`, pageParam((await searchParams).page))) : {};
}

export default async function BrandPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const result = await resolvePage(slug, await getBrand(slug), (current) => `/thuong-hieu/${current}`, query);
  if (result.kind !== "found") return null;
  const brand = result.data;
  return (
    <Listing
      pathname={`/thuong-hieu/${brand.slug}`}
      params={query}
      scope={{ brand: brand.slug }}
      listName={brand.name}
      header={
        <>
          {brand.seo ? (
            <>
              <Breadcrumb items={seoCrumbs(brand.seo)} />
              <SeoJsonLd seo={brand.seo} />
            </>
          ) : null}
          <h1 className="text-2xl font-semibold">{brand.name}</h1>
          {brand.description ? <p className="mt-2 max-w-2xl text-neutral-600">{brand.description}</p> : null}
        </>
      }
    />
  );
}

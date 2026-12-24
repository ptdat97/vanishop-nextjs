import { PageLocales } from "components/layout/page-locales";
import { redirectToSlug } from "lib/catalog/lookup";
import { slugAlternates, slugPaths } from "lib/i18n/metadata";
import { pageParam } from "lib/catalog/page-param";
import { Breadcrumb } from "components/catalog/breadcrumb";
import { ResponsiveImage } from "components/content/responsive-image";
import { Listing } from "components/catalog/listing";
import { SeoJsonLd, seoCrumbs, seoMetadata } from "components/catalog/seo";
import type { SearchParams } from "lib/catalog/listing-params";
import { getCollection } from "lib/vanishop/catalog";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const collection = await getCollection((await params).slug);
  if (!collection) return {};
  return seoMetadata(collection.seo, await slugAlternates("/bo-suu-tap", collection, pageParam((await searchParams).page)));
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const collection = await getCollection(slug);
  if (!collection) notFound();
  await redirectToSlug(slug, collection.slug, (current) => `/bo-suu-tap/${current}`, query);
  return (
    <Listing
      pathname={`/bo-suu-tap/${collection.slug}`}
      params={query}
      scope={{ collection: collection.slug }}
      listName={collection.name}
      header={
        <>
          <PageLocales paths={slugPaths("/bo-suu-tap", collection)} />
          <Breadcrumb items={seoCrumbs(collection.seo)} />
          <SeoJsonLd seo={collection.seo} />
          <div className="grid gap-4 md:grid-cols-2 md:items-center">
            <div>
              <h1 className="text-3xl font-semibold">{collection.name}</h1>
              {collection.description ? <p className="mt-2 text-neutral-600">{collection.description}</p> : null}
            </div>
            {collection.image_url ? (
              <ResponsiveImage
                image={collection.responsive_image}
                src={collection.image_url}
                srcSet={collection.image_srcset ?? undefined}
                sizes="50vw"
                alt={collection.name}
                className="max-h-80 w-full rounded-lg object-cover"
              />
            ) : null}
          </div>
        </>
      }
    />
  );
}

import { Breadcrumb } from "components/catalog/breadcrumb";
import { ResponsiveImage } from "components/content/responsive-image";
import { Listing } from "components/catalog/listing";
import { SeoJsonLd, seoCrumbs, seoMetadata } from "components/catalog/seo";
import type { SearchParams } from "lib/catalog/listing-params";
import { getCollection } from "lib/vanishop/catalog";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = await getCollection((await params).slug);
  if (!collection) return {};
  return seoMetadata(collection.seo, { alternates: { canonical: `/bo-suu-tap/${collection.slug}` } });
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const collection = await getCollection((await params).slug);
  if (!collection) notFound();
  return (
    <Listing
      pathname={`/bo-suu-tap/${collection.slug}`}
      params={await searchParams}
      scope={{ collection: collection.slug }}
      listName={collection.name}
      header={
        <>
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

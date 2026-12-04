import { Breadcrumb } from "components/catalog/breadcrumb";
import { Listing } from "components/catalog/listing";
import type { SearchParams } from "lib/catalog/listing-params";
import { foundData, resolvePage } from "lib/catalog/lookup";
import { getCategory } from "lib/vanishop/catalog";
import { storefrontOrigin } from "lib/vanishop/config";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = foundData(await getCategory((await params).slug));
  if (!category) return {};
  return {
    title: category.meta_title ?? category.name,
    description: category.meta_description ?? category.description ?? undefined,
    alternates: { canonical: `/danh-muc/${category.slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const result = resolvePage(await getCategory(slug), (current) => `/danh-muc/${current}`, query);
  if (result.kind !== "found") return null;
  const category = result.data;
  const crumbs = [
    { name: "Trang chủ", href: "/" },
    ...(category.breadcrumb ?? []).map((c) => ({ name: c.name ?? c.slug, href: `/danh-muc/${c.slug}` })),
  ];
  if (!crumbs.some((c) => c.href === `/danh-muc/${category.slug}`))
    crumbs.push({ name: category.name ?? category.slug, href: `/danh-muc/${category.slug}` });

  return (
    <Listing
      pathname={`/danh-muc/${category.slug}`}
      params={query}
      scope={{ category: category.slug }}
      header={
        <>
          <Breadcrumb items={crumbs} origin={storefrontOrigin()} />
          <h1 className="text-2xl font-semibold">{category.name}</h1>
          {category.description ? <p className="mt-2 max-w-2xl text-neutral-600">{category.description}</p> : null}
        </>
      }
    />
  );
}

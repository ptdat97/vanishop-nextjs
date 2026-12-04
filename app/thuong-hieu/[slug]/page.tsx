import { Breadcrumb } from "components/catalog/breadcrumb";
import { Listing } from "components/catalog/listing";
import type { SearchParams } from "lib/catalog/listing-params";
import { foundData, resolvePage } from "lib/catalog/lookup";
import { getBrand } from "lib/vanishop/catalog";
import { storefrontOrigin } from "lib/vanishop/config";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const brand = foundData(await getBrand((await params).slug));
  if (!brand) return {};
  return {
    title: brand.meta_title ?? brand.name,
    description: brand.meta_description ?? brand.description ?? undefined,
    alternates: { canonical: `/thuong-hieu/${brand.slug}` },
  };
}

export default async function BrandPage({ params, searchParams }: Props) {
  const query = await searchParams;
  const result = resolvePage(await getBrand((await params).slug), (current) => `/thuong-hieu/${current}`, query);
  if (result.kind !== "found") return null;
  const brand = result.data;
  return (
    <Listing
      pathname={`/thuong-hieu/${brand.slug}`}
      params={query}
      scope={{ brand: brand.slug }}
      header={
        <>
          <Breadcrumb
            items={[
              { name: "Trang chủ", href: "/" },
              { name: "Thương hiệu", href: "/thuong-hieu" },
              { name: brand.name, href: `/thuong-hieu/${brand.slug}` },
            ]}
            origin={storefrontOrigin()}
          />
          <h1 className="text-2xl font-semibold">{brand.name}</h1>
          {brand.description ? <p className="mt-2 max-w-2xl text-neutral-600">{brand.description}</p> : null}
        </>
      }
    />
  );
}

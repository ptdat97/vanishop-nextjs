import { ProductGrid } from "components/product/product-card";
import { SUGGESTED } from "lib/catalog/screens";
import { getCollections, listProducts } from "lib/vanishop/catalog";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Bộ sưu tập", alternates: { canonical: "/bo-suu-tap" } };

/** Tất cả bộ sưu tập (`GET /collections`) và sản phẩm gợi ý, như trang Blade. */
export default async function CollectionsPage() {
  const [collections, suggested] = await Promise.all([getCollections(), listProducts({ per_page: SUGGESTED })]);
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-8">
      <div>
        <h1 className="mb-6 text-2xl font-semibold">Bộ sưu tập</h1>
        {collections.length ? (
          <ul className="grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((collection) => (
              <li key={collection.id}>
                <Link href={`/bo-suu-tap/${collection.slug}`} className="group grid gap-2">
                  <span className="block aspect-[3/2] overflow-hidden rounded-lg bg-neutral-100">
                    {collection.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={collection.image_url}
                        srcSet={collection.image_srcset || undefined}
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </span>
                  <span className="font-medium group-hover:underline">{collection.name}</span>
                  {collection.description ? <span className="line-clamp-2 text-sm text-neutral-600">{collection.description}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-neutral-600">Chưa có bộ sưu tập.</p>
        )}
      </div>
      {suggested.data.length ? (
        <section>
          <h2 className="mb-4 text-xl font-semibold">Có thể bạn thích</h2>
          <ProductGrid products={suggested.data} />
        </section>
      ) : null}
    </div>
  );
}

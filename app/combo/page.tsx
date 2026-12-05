import { BundleForm } from "components/content/bundle-form";
import { PriceRange } from "components/product/price";
import { pageParam } from "lib/catalog/page-param";
import { getBundles } from "lib/vanishop/content";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = { searchParams: Promise<{ page?: string | string[] }> };

export const metadata: Metadata = { title: "Combo", alternates: { canonical: "/combo" } };

/** Combo (plugin `vani.bundles`): `GET /x/vani-bundles/bundles`; chọn phân loại từng món rồi thêm cả bộ. */
export default async function BundlesPage({ searchParams }: Props) {
  const page = pageParam((await searchParams).page);
  const list = await getBundles(page);
  if (!list) notFound();
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-8 text-2xl font-semibold">Combo</h1>
      {list.data.length === 0 ? <p className="text-neutral-600">Hiện chưa có combo.</p> : null}
      <div className="grid gap-8">
        {list.data.map((bundle) => (
          <section key={bundle.id} className="rounded-lg border p-5" aria-label={bundle.name} data-bundle={bundle.id}>
            {bundle.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={bundle.image_url} alt="" loading="lazy" className="mb-4 h-40 w-full rounded object-cover" />
            ) : null}
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-medium">{bundle.name}</h2>
              <span className="rounded bg-black px-2 py-0.5 text-xs text-white">Tiết kiệm {bundle.discount_percent}%</span>
            </div>
            {bundle.description ? <p className="mb-4 text-sm text-neutral-600">{bundle.description}</p> : null}
            <ul className="mb-2 grid gap-3">
              {bundle.items.map((item, index) => (
                <li key={`${item.product.id}-${index}`} className="flex gap-3 text-sm">
                  {item.product.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.product.image_url}
                      alt=""
                      loading="lazy"
                      width={64}
                      height={80}
                      className="h-20 w-16 rounded object-cover"
                    />
                  ) : null}
                  <div>
                    <Link href={`/san-pham/${item.product.slug}`} className="font-medium hover:underline">
                      {item.product.name}
                    </Link>
                    {item.quantity > 1 ? <span className="text-neutral-500"> × {item.quantity}</span> : null}
                    {item.product.price ? (
                      <div className="mt-1">
                        <PriceRange price={item.product.price} hidden={item.product.price_hidden} />
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
            <BundleForm
              available={bundle.available}
              items={bundle.items.map((item) => ({
                name: item.product.name ?? item.product.slug,
                slug: item.product.slug,
                quantity: item.quantity,
                available: item.available,
                selectedVariantId: item.selected_variant_id ?? null,
                variants: item.variants,
              }))}
            >
              {bundle.total ? (
                <p className="text-sm">
                  <span className="text-neutral-500">Trọn bộ từ </span>
                  <span className="text-lg font-medium tabular-nums">{bundle.total.formatted}</span>
                  {bundle.compare_at ? <s className="ms-1 text-neutral-500 tabular-nums">{bundle.compare_at.formatted}</s> : null}
                  {bundle.saving ? <span className="block text-xs text-neutral-500">Tiết kiệm {bundle.saving.formatted}</span> : null}
                </p>
              ) : (
                <span />
              )}
            </BundleForm>
          </section>
        ))}
      </div>
    </div>
  );
}

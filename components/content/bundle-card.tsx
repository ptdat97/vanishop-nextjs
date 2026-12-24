import { getT } from "lib/i18n/server";
import { BundleForm } from "components/content/bundle-form";
import { PriceRange } from "components/product/price";
import type { Bundle } from "lib/vanishop/content";
import Link from "components/link";

/** Một combo (`vani-bundles::bundle`): ảnh, món, giá trọn bộ và form chọn phân loại — dùng ở `/combo` và trang sản phẩm. */
export async function BundleCard({ bundle, heading: Heading = "h2" }: { bundle: Bundle; heading?: "h2" | "h3" }) {
  const t = await getT();
  return (
    <section className="rounded-lg border p-5" aria-label={bundle.name} data-bundle={bundle.id}>
      {bundle.image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={bundle.image_url} alt="" loading="lazy" className="mb-4 h-40 w-full rounded object-cover" />
      ) : null}
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <Heading className="text-lg font-medium">{bundle.name}</Heading>
        <span className="rounded bg-black px-2 py-0.5 text-xs text-white">
          {t("Tiết kiệm {amount}", { amount: `${bundle.discount_percent}%` })}
        </span>
      </div>
      {bundle.description ? <p className="mb-4 text-sm text-neutral-600">{bundle.description}</p> : null}
      <ul className="mb-2 grid gap-3">
        {bundle.items.map((item, index) => (
          <li key={`${item.product.id}-${index}`} className="flex gap-3 text-sm">
            {item.product.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.product.image_url} alt="" loading="lazy" width={64} height={80} className="h-20 w-16 rounded object-cover" />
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
            <span className="text-neutral-500">{t("Trọn bộ từ")} </span>
            <span className="text-lg font-medium tabular-nums">{bundle.total.formatted}</span>
            {bundle.compare_at ? <s className="ms-1 text-neutral-500 tabular-nums">{bundle.compare_at.formatted}</s> : null}
            {bundle.saving ? (
              <span className="block text-xs text-neutral-500">{t("Tiết kiệm {amount}", { amount: bundle.saving.formatted })}</span>
            ) : null}
          </p>
        ) : (
          <span />
        )}
      </BundleForm>
    </section>
  );
}

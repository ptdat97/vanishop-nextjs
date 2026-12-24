import { pageAlternates } from "lib/i18n/metadata";
import type { Metadata } from "next";
import { getT } from "lib/i18n/server";
import { HomeBlocks } from "components/home/blocks";
import { ProductGrid } from "components/product/product-card";
import { SUGGESTED } from "lib/catalog/screens";
import { getBrands, getCategories, getHome, listProducts } from "lib/vanishop/catalog";
import Link from "components/link";
import { PaymentReturnNotice } from "components/home/payment-return-notice";
import { Suspense } from "react";

export function generateMetadata(): Promise<Metadata> {
  return pageAlternates("/");
}

/**
 * Trang chủ dựng từ khối (`GET /pages/home`). Chưa cấu hình (`meta.configured: false`) → ghép như Blade (0.5.167):
 * danh mục, thương hiệu, sản phẩm mới.
 */
export default async function HomePage() {
  const home = await getHome();
  return (
    <>
      <Suspense>
        <PaymentReturnNotice />
      </Suspense>
      {home.meta.configured ? <HomeBlocks blocks={home.data ?? []} /> : <HomeFallback />}
    </>
  );
}

async function HomeFallback() {
  const t = await getT();
  const [categories, brands, newest] = await Promise.all([getCategories(), getBrands(), listProducts({ per_page: SUGGESTED })]);
  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-4 py-8">
      <section>
        <h2 className="mb-4 text-xl font-semibold">{t("Danh mục")}</h2>
        <ul className="flex flex-wrap gap-3">
          {categories.map((category) => (
            <li key={category.id}>
              <Link href={`/danh-muc/${category.slug}`} className="rounded-full border px-4 py-2 text-sm hover:border-black">
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {newest.data.length ? (
        <section>
          <h2 className="mb-4 text-xl font-semibold">{t("Sản phẩm mới")}</h2>
          <ProductGrid products={newest.data} />
        </section>
      ) : null}
      {brands.length ? (
        <section>
          <h2 className="mb-4 text-xl font-semibold">{t("Thương hiệu")}</h2>
          <ul className="flex flex-wrap gap-3">
            {brands.map((brand) => (
              <li key={brand.id}>
                <Link href={`/thuong-hieu/${brand.slug}`} className="text-sm hover:underline">
                  {brand.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

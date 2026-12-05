import { HomeBlocks } from "components/home/blocks";
import { ProductGrid } from "components/product/product-card";
import { SUGGESTED } from "lib/catalog/screens";
import { getBrands, getCategories, listProducts } from "lib/vanishop/catalog";
import Link from "next/link";
import { PaymentReturnNotice } from "components/home/payment-return-notice";
import { cached, storefrontApi, unwrap } from "lib/vanishop/client";
import { Suspense } from "react";

/**
 * Trang chủ dựng từ khối (`GET /pages/home`). Chưa cấu hình (`meta.configured: false`) → ghép như Blade (0.5.167):
 * danh mục, thương hiệu, sản phẩm mới.
 */
export default async function HomePage() {
  const home = unwrap(await storefrontApi().GET("/pages/home", { fetch: cached(["home"]) }));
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
  const [categories, brands, newest] = await Promise.all([getCategories(), getBrands(), listProducts({ per_page: SUGGESTED })]);
  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-4 py-8">
      <section>
        <h2 className="mb-4 text-xl font-semibold">Danh mục</h2>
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
          <h2 className="mb-4 text-xl font-semibold">Sản phẩm mới</h2>
          <ProductGrid products={newest.data} />
        </section>
      ) : null}
      {brands.length ? (
        <section>
          <h2 className="mb-4 text-xl font-semibold">Thương hiệu</h2>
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

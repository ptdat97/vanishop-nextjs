import { ProductGrid } from "components/product/product-card";
import { toListingQuery, type SearchParams } from "lib/catalog/listing-params";
import { listProducts, type ProductQuery } from "lib/vanishop/catalog";
import { getStore } from "lib/vanishop/store";
import type { ReactNode } from "react";
import { Filters, Pagination, SortLinks } from "./filters";

/** Trang danh sách dùng chung (danh mục, bộ sưu tập, thương hiệu, tìm kiếm): bộ lọc + lưới + phân trang. */
export async function Listing({
  pathname,
  params,
  scope,
  header,
  locale,
}: {
  pathname: string;
  params: SearchParams;
  scope: Pick<ProductQuery, "category" | "collection" | "brand">;
  header: ReactNode;
  locale?: string;
}) {
  const query = { ...toListingQuery(params), ...scope } as ProductQuery;
  const [list, store] = await Promise.all([listProducts(query, locale), getStore(locale)]);
  const { meta } = list;
  // Giá bị ẩn với người xem → không sắp theo giá (giống Blade; API bỏ facet giá trong trường hợp này).
  const sortableByPrice = !store.prices.hidden;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {header}
      <div className="mt-6 grid gap-8 md:grid-cols-[220px_1fr]">
        <aside>
          <Filters filters={meta.filters} pathname={pathname} params={params} />
        </aside>
        <div>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-neutral-500">{meta.total} sản phẩm</p>
            <SortLinks pathname={pathname} params={params} sortableByPrice={sortableByPrice} />
          </div>
          {list.data.length ? (
            <ProductGrid products={list.data} />
          ) : (
            <p className="py-16 text-center text-neutral-500">Không có sản phẩm phù hợp.</p>
          )}
          <Pagination pathname={pathname} params={params} page={meta.page} perPage={meta.per_page} total={meta.total} />
        </div>
      </div>
    </div>
  );
}

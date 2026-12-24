import { getT } from "lib/i18n/server";
import { clientOf } from "lib/vanishop/client";
import { headers } from "next/headers";
import { ProductGrid } from "components/product/product-card";
import { toListingQuery, type SearchParams } from "lib/catalog/listing-params";
import { listProducts, type ProductQuery } from "lib/vanishop/catalog";
import { getStore } from "lib/vanishop/store";
import { TrackEvent } from "components/tracking/track-event";
import { trackingOf } from "lib/catalog/tracking-data";
import type { ReactNode } from "react";

/** Số thẻ tối đa trong `view_item_list` (như `Payloads::LIST_LIMIT` của plugin). */
const LIST_LIMIT = 30;
import { Filters, Pagination, SortLinks } from "./filters";

/** Trang danh sách dùng chung (danh mục, bộ sưu tập, thương hiệu, tìm kiếm): bộ lọc + lưới + phân trang. */
export async function Listing({
  pathname,
  params,
  scope,
  header,
  locale,
  listName,
  searchTerm,
}: {
  pathname: string;
  params: SearchParams;
  scope: Pick<ProductQuery, "category" | "collection" | "brand">;
  header: ReactNode;
  locale?: string;
  /** Tên danh sách cho sự kiện `view_item_list` (danh mục/thương hiệu/bộ sưu tập; tìm kiếm: "search" như Blade). */
  listName: string;
  /** Từ khoá tìm kiếm → sự kiện `search`. */
  searchTerm?: string;
}) {
  const t = await getT();
  const query = { ...toListingQuery(params), ...scope } as ProductQuery;
  const client = query.q ? clientOf(await headers()) : undefined;
  const [list, store] = await Promise.all([listProducts(query, locale, client), getStore(locale)]);
  const { meta } = list;
  // Giá bị ẩn với người xem → không sắp theo giá (giống Blade; API bỏ facet giá trong trường hợp này).
  const sortableByPrice = !store.prices.hidden;
  // view_item_list (G41): `item` do VaniShop dựng cho từng thẻ; thêm vị trí và tên danh sách như Blade (tối đa 30).
  const items = list.data
    .slice(0, LIST_LIMIT)
    .map((card, index) => {
      const item = trackingOf("product_card", card)?.item;
      return item ? { ...(item as object), index } : null;
    })
    .filter((item) => item !== null);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {searchTerm ? <TrackEvent name="search" data={{ search_term: searchTerm }} /> : null}
      {items.length ? <TrackEvent name="view_item_list" data={{ item_list_name: listName, items }} /> : null}
      {header}
      <div className="mt-6 grid gap-8 md:grid-cols-[220px_1fr]">
        <aside>
          <Filters filters={meta.filters} pathname={pathname} params={params} exponent={store.currency.exponent} />
        </aside>
        <div>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-neutral-500">{t("{total} sản phẩm", { total: meta.total })}</p>
            <SortLinks pathname={pathname} params={params} sortableByPrice={sortableByPrice} />
          </div>
          {list.data.length ? (
            <ProductGrid products={list.data} />
          ) : (
            <p className="py-16 text-center text-neutral-500">{t("Không có sản phẩm phù hợp.")}</p>
          )}
          <Pagination pathname={pathname} params={params} page={meta.page} perPage={meta.per_page} total={meta.total} />
        </div>
      </div>
    </div>
  );
}

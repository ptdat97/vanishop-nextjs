import "server-only";

import { cache } from "react";
import { cached, noStoreFetch, storefrontApi, unwrap } from "./client";
import { VaniApiError } from "./errors";
import type { paths } from "./generated/storefront";

type Json<P extends keyof paths, M extends "get" | "post"> = paths[P][M] extends {
  responses: { 200: { content: { "application/json": infer B } } };
}
  ? B
  : never;

export type ProductList = Json<"/products", "get">;
export type ProductCard = ProductList["data"][number];
export type ProductFacets = NonNullable<ProductList["meta"]["facets"]>;
export type ProductFilter = ProductList["meta"]["filters"][number];
export type ProductDetail = Json<"/products/{slug}", "get">["data"];
/** GAP-G17: `breadcrumb` (0.3.66) có trong response nhưng schema `category.v1` không mô tả. */
export type Category = Json<"/categories/{slug}", "get">["data"] & { breadcrumb?: { id: number; slug: string; name: string }[] };
/** GAP-G17: `meta_title`, `meta_description`, `logo_srcset` có trong response nhưng schema `brand.v1` không mô tả. */
export type Brand = Json<"/brands/{slug}", "get">["data"] & {
  meta_title?: string | null;
  meta_description?: string | null;
  logo_srcset?: string | null;
};
export type Collection = Json<"/collections/{slug}", "get">["data"];
export type Suggestions = Json<"/search/suggestions", "get">["data"];
export type ProductQuery = NonNullable<paths["/products"]["get"]["parameters"]["query"]>;

/** 404 của API → null (trang gọi notFound()); lỗi khác ném tiếp. */
async function orNull<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (error) {
    if (error instanceof VaniApiError && error.status === 404) return null;
    throw error;
  }
}

export const getCategories = cache(
  async (locale?: string) => unwrap(await storefrontApi({ locale }).GET("/categories", { fetch: cached(["categories"]) })).data,
);

export const getCategory = cache((slug: string, locale?: string) =>
  orNull(
    async (): Promise<Category> =>
      unwrap(
        await storefrontApi({ locale }).GET("/categories/{slug}", {
          params: { path: { slug } },
          fetch: cached(["categories", `category:${slug}`]),
        }),
      ).data,
  ),
);

export const getBrands = cache(
  async (locale?: string) => unwrap(await storefrontApi({ locale }).GET("/brands", { fetch: cached(["brands"]) })).data,
);

export const getBrand = cache((slug: string, locale?: string) =>
  orNull(
    async (): Promise<Brand> =>
      unwrap(
        await storefrontApi({ locale }).GET("/brands/{slug}", { params: { path: { slug } }, fetch: cached(["brands", `brand:${slug}`]) }),
      ).data,
  ),
);

export const getCollection = cache((slug: string, locale?: string) =>
  orNull(
    async () =>
      unwrap(
        await storefrontApi({ locale }).GET("/collections/{slug}", {
          params: { path: { slug } },
          fetch: cached(["collections", `collection:${slug}`]),
        }),
      ).data,
  ),
);

/**
 * GAP-G16: slug cũ (301) và sản phẩm ngừng bán (410 + gợi ý) chỉ có ở controller Blade; API trả 404 cho cả hai.
 */
export const getProduct = cache((slug: string, locale?: string) =>
  orNull(
    async () =>
      unwrap(
        await storefrontApi({ locale }).GET("/products/{slug}", {
          params: { path: { slug } },
          fetch: cached(["products", `product:${slug}`]),
        }),
      ).data,
  ),
);

/** Danh sách + facet. Có `q` thì không cache (api.md §2). */
export async function listProducts(query: ProductQuery, locale?: string): Promise<ProductList> {
  const fetch = query.q ? noStoreFetch : cached(["products"]);
  return unwrap(await storefrontApi({ locale }).GET("/products", { params: { query }, fetch }));
}

export async function getSuggestions(q: string, locale?: string): Promise<Suggestions> {
  return unwrap(await storefrontApi({ locale }).GET("/search/suggestions", { params: { query: { q, limit: 6 } } })).data;
}

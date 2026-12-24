import "server-only";

import { cache } from "react";
import { cached, noStoreFetch, storefrontApi, unwrap, type RequestContext } from "./client";
import { VaniApiError } from "./errors";
import type { paths } from "./generated/storefront";
import { currentMarket } from "./market";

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
export type Category = Json<"/categories/{slug}", "get">["data"];
export type Brand = Json<"/brands/{slug}", "get">["data"];
export type Collection = Json<"/collections/{slug}", "get">["data"];
export type CollectionSummary = Json<"/collections", "get">["data"][number];
export type Suggestions = Json<"/search/suggestions", "get">["data"];
export type ProductQuery = NonNullable<paths["/products"]["get"]["parameters"]["query"]>;

/**
 * Kết quả tra một trang catalog theo slug (Core 0.5.155, G16 — cùng kết quả với trang Blade):
 * - `moved`: slug đã đổi (`storefront.slug_moved`) → trang chuyển hướng vĩnh viễn sang `slug`;
 * - `discontinued`: sản phẩm ngừng bán (`storefront.product_discontinued`, 410) → trang gợi ý cùng danh mục;
 * - null: không tồn tại (`http.404`).
 */
export type Lookup<T> =
  { kind: "found"; data: T } | { kind: "moved"; slug: string } | { kind: "discontinued"; name: string; categorySlug: string | null };

export async function lookup<T>(load: () => Promise<T>): Promise<Lookup<T> | null> {
  try {
    return { kind: "found", data: await load() };
  } catch (error) {
    if (!(error instanceof VaniApiError)) throw error;
    const details = (error.details ?? {}) as { slug?: unknown; name?: unknown; category_slug?: unknown };
    if (error.is("storefront.slug_moved") && typeof details.slug === "string") return { kind: "moved", slug: details.slug };
    if (error.is("storefront.product_discontinued")) {
      return {
        kind: "discontinued",
        name: typeof details.name === "string" ? details.name : "",
        categorySlug: typeof details.category_slug === "string" ? details.category_slug : null,
      };
    }
    if (error.status === 404) return null;
    throw error;
  }
}

/** 404 của API → null (trang gọi notFound()); lỗi khác ném tiếp. */
async function orNull<T>(load: () => Promise<T>): Promise<T | null> {
  const found = await lookup(load);
  return found?.kind === "found" ? found.data : null;
}

export const getCategories = cache(
  async (locale?: string) =>
    unwrap(await storefrontApi({ locale, market: await currentMarket() }).GET("/categories", { fetch: cached(["categories"]) })).data,
);

export const getCategory = cache((slug: string, locale?: string) =>
  lookup(
    async (): Promise<Category> =>
      unwrap(
        await storefrontApi({ locale, market: await currentMarket() }).GET("/categories/{slug}", {
          params: { path: { slug } },
          fetch: cached(["categories", `category:${slug}`]),
        }),
      ).data,
  ),
);

export const getBrands = cache(
  async (locale?: string) =>
    unwrap(await storefrontApi({ locale, market: await currentMarket() }).GET("/brands", { fetch: cached(["brands"]) })).data,
);

export const getBrand = cache((slug: string, locale?: string) =>
  lookup(
    async (): Promise<Brand> =>
      unwrap(
        await storefrontApi({ locale, market: await currentMarket() }).GET("/brands/{slug}", {
          params: { path: { slug } },
          fetch: cached(["brands", `brand:${slug}`]),
        }),
      ).data,
  ),
);

/** Khối trang chủ; giá trong khối theo thị trường đang chọn. */
export const getHome = cache(async () =>
  unwrap(await storefrontApi({ market: await currentMarket() }).GET("/pages/home", { fetch: cached(["home"]) })),
);

/** Bộ sưu tập đang hiện theo thứ tự ở Admin (trang `/bo-suu-tap`). */
export const getCollections = cache(
  async (locale?: string) =>
    unwrap(await storefrontApi({ locale, market: await currentMarket() }).GET("/collections", { fetch: cached(["collections"]) })).data,
);

export const getCollection = cache((slug: string, locale?: string) =>
  orNull(
    async () =>
      unwrap(
        await storefrontApi({ locale, market: await currentMarket() }).GET("/collections/{slug}", {
          params: { path: { slug } },
          fetch: cached(["collections", `collection:${slug}`]),
        }),
      ).data,
  ),
);

export const getProduct = cache((slug: string, locale?: string) =>
  lookup(
    async () =>
      unwrap(
        await storefrontApi({ locale, market: await currentMarket() }).GET("/products/{slug}", {
          params: { path: { slug } },
          fetch: cached(["products", `product:${slug}`]),
        }),
      ).data,
  ),
);

/** Danh sách + facet. Có `q` thì không cache (api.md §2). */
export async function listProducts(query: ProductQuery, locale?: string, client?: RequestContext["client"]): Promise<ProductList> {
  const fetch = query.q || client ? noStoreFetch : cached(["products"]);
  return unwrap(await storefrontApi({ locale, client, market: await currentMarket() }).GET("/products", { params: { query }, fetch }));
}

export async function getSuggestions(q: string, client: NonNullable<RequestContext["client"]>): Promise<Suggestions> {
  return unwrap(
    await storefrontApi({ client, market: await currentMarket() }).GET("/search/suggestions", { params: { query: { q, limit: 6 } } }),
  ).data;
}

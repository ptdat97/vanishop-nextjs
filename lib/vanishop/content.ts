import "server-only";

import { cache } from "react";
import { cached, pluginApi, unwrap } from "./client";
import { VaniApiError } from "./errors";
import { extensionOf, type Extensions } from "./extensions";
import type { paths as Bundles } from "./generated/plugins/Bundles";
import type { paths as Cms } from "./generated/plugins/Cms";
import type { paths as Lookbook } from "./generated/plugins/Lookbook";
import type { paths as PricingCampaign } from "./generated/plugins/PricingCampaign";
import { currentMarket } from "./market";

/**
 * Plugin nội dung (N5): CMS (trang, bài viết), Lookbook, Combo (Bundles), Ưu đãi (PricingCampaign). Đọc công khai, cache
 * theo tag như catalog. Plugin tắt → VaniShop trả 404 cho `/x/<plugin>` → hàm trả null, trang gọi `notFound()`.
 */
export const CMS_PLUGIN = "vani.cms";
export const LOOKBOOK_PLUGIN = "vani.lookbook";
export const BUNDLES_PLUGIN = "vani.bundles";
export const CAMPAIGN_PLUGIN = "vani.pricing-campaign";

type Json<P, K extends keyof P, M extends string> =
  P[K] extends Record<M, { responses: { 200: { content: { "application/json": infer R } } } }> ? R : never;

export type PostList = Json<Cms, "/posts", "get">;
export type Post = Json<Cms, "/posts/{slug}", "get">["data"];
export type PostCategory = Json<Cms, "/categories", "get">["data"][number];
export type CmsPage = Json<Cms, "/pages/{slug}", "get">["data"];
export type LookbookList = Json<Lookbook, "/lookbooks", "get">;
export type LookbookDetail = Json<Lookbook, "/lookbooks/{slug}", "get">["data"];
export type BundleList = Json<Bundles, "/bundles", "get">;
export type Bundle = BundleList["data"][number];
export type Campaign = Json<PricingCampaign, "/campaigns", "get">["data"][number];

/** 404 (không có / plugin tắt) → null; lỗi khác ném tiếp. */
async function orNull<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (error) {
    if (error instanceof VaniApiError && error.status === 404) return null;
    throw error;
  }
}

const cms = async () => pluginApi<Cms>("/x/vani-cms", { market: await currentMarket() });
const lookbook = async () => pluginApi<Lookbook>("/x/vani-lookbook", { market: await currentMarket() });

export const getPosts = cache((page: number, category?: string) =>
  orNull(async () =>
    unwrap(
      await (
        await cms()
      ).GET("/posts", {
        params: { query: { page, ...(category ? { category } : {}) } },
        fetch: cached(["cms", "cms:posts"]),
      }),
    ),
  ),
);

export const getPostCategories = cache(() =>
  orNull(async () => unwrap(await (await cms()).GET("/categories", { fetch: cached(["cms", "cms:categories"]) })).data),
);

export const getPost = cache((slug: string) =>
  orNull(
    async () =>
      unwrap(await (await cms()).GET("/posts/{slug}", { params: { path: { slug } }, fetch: cached(["cms", `cms:post:${slug}`]) })).data,
  ),
);

export const getCmsPage = cache((slug: string) =>
  orNull(
    async () =>
      unwrap(await (await cms()).GET("/pages/{slug}", { params: { path: { slug } }, fetch: cached(["cms", `cms:page:${slug}`]) })).data,
  ),
);

export const getLookbooks = cache((page: number) =>
  orNull(async () => unwrap(await (await lookbook()).GET("/lookbooks", { params: { query: { page } }, fetch: cached(["lookbook"]) }))),
);

export const getLookbook = cache((slug: string) =>
  orNull(
    async () =>
      unwrap(
        await (await lookbook()).GET("/lookbooks/{slug}", { params: { path: { slug } }, fetch: cached(["lookbook", `lookbook:${slug}`]) }),
      ).data,
  ),
);

export const getBundles = cache((page: number) =>
  orNull(async () =>
    unwrap(
      await pluginApi<Bundles>("/x/vani-bundles", { market: await currentMarket() }).GET("/bundles", {
        params: { query: { page } },
        fetch: cached(["bundles"]),
      }),
    ),
  ),
);

/** Combo đang chạy chứa sản phẩm (tối đa 3) cho trang sản phẩm, như khung "Mua trọn bộ" của Blade (G20). */
export const getProductBundles = cache((productId: number) =>
  orNull(
    async () =>
      unwrap(
        await pluginApi<Bundles>("/x/vani-bundles", { market: await currentMarket() }).GET("/bundles", {
          params: { query: { product: productId } },
          fetch: cached(["bundles"]),
        }),
      ).data,
  ),
);

export const STORE_CONTENTS_PLUGIN = "vani.store-contents";

/**
 * Banner đầu trang danh mục / thương hiệu / bộ sưu tập (`vani.store-contents`, Core 0.5.181): nằm trong
 * `extensions["vani.store-contents"].banner` của chính tài nguyên đó, cùng dữ liệu `banner.blade.php` dùng. Ảnh mobile
 * thiếu thì VaniShop đã thay bằng ảnh desktop; HTML đã làm sạch.
 */
export type CategoryBanner = Extensions["category"]["vani.store-contents"]["banner"];

/** Banner của một tài nguyên catalog có `extensions`; plugin tắt hoặc không có banner → null. */
export function catalogBanner(resource: { extensions?: Record<string, unknown> }): CategoryBanner | null {
  return extensionOf(resource, "category", STORE_CONTENTS_PLUGIN)?.banner ?? null;
}

export type CampaignQuery = NonNullable<PricingCampaign["/campaigns"]["get"]["parameters"]["query"]>;

/** Ưu đãi (lọc `status`, sắp xếp `sort` như trang Blade): số suất còn lại đổi liên tục → cache ngắn. */
export const getCampaigns = cache((status?: CampaignQuery["status"], sort?: CampaignQuery["sort"]) =>
  orNull(
    async () =>
      unwrap(
        await pluginApi<PricingCampaign>("/x/vani-pricing-campaign", { market: await currentMarket() }).GET("/campaigns", {
          params: { query: { ...(status ? { status } : {}), ...(sort ? { sort } : {}) } },
          fetch: cached(["campaigns"], 15),
        }),
      ).data,
  ),
);

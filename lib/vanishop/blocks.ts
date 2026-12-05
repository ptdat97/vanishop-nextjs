import type { components as Core } from "./generated/storefront";
import type { components as Bundles } from "./generated/plugins/Bundles";
import type { components as Cms } from "./generated/plugins/Cms";
import type { components as Lookbook } from "./generated/plugins/Lookbook";
import type { components as PricingCampaign } from "./generated/plugins/PricingCampaign";
import type { components as Extras } from "./generated/plugins/StorefrontExtras";

/**
 * Khối trang chủ (`GET /pages/home`) theo loại, sinh từ spec (G15 đóng ở Core 0.5.172): khối Core từ
 * `components.schemas["block.<type>"]` của OpenAPI Core, khối plugin từ `openapi.json` của plugin. Loại không có ở đây
 * (plugin mới) thì bỏ qua.
 */
type Schemas = Core["schemas"] & Bundles["schemas"] & Cms["schemas"] & Lookbook["schemas"] & PricingCampaign["schemas"] & Extras["schemas"];
type BlockKey<K> = K extends `block.${infer T}` ? T : never;

export const BLOCK_TYPES = [
  "hero",
  "product_grid",
  "brand_grid",
  "rich_text",
  "cms_latest_posts",
  "lookbook_latest",
  "pricing_campaign",
  "bundle",
  "extras_banner_grid",
  "extras_bestsellers",
  "extras_category_grid",
  "extras_featured_collection",
  "extras_features",
  "extras_markdown",
  "extras_product_tabs",
  "extras_slideshow",
  "extras_video_hero",
] as const satisfies readonly BlockKey<keyof Schemas>[];

export type BlockType = (typeof BLOCK_TYPES)[number];
export type HomeBlock = { [T in BlockType]: { type: T; data: Schemas[`block.${T}`] } }[BlockType];
export type BlockOf<T extends BlockType> = Extract<HomeBlock, { type: T }>;
export type UnknownBlock = NonNullable<Core["schemas"]["home"]["data"]>[number];

const known = new Set<string>(BLOCK_TYPES);

export function isKnownBlock(block: UnknownBlock): block is HomeBlock {
  return known.has(block.type);
}

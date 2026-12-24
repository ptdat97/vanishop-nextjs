import type { components as EInvoice } from "./generated/plugins/EInvoice";
import type { components as Loyalty } from "./generated/plugins/Loyalty";
import type { components as Preorder } from "./generated/plugins/Preorder";
import type { components as PromotionRules } from "./generated/plugins/PromotionRules";
import type { components as ScarcitySignals } from "./generated/plugins/ScarcitySignals";
import type { components as SizeChart } from "./generated/plugins/SizeChart";
import type { components as StoreContents } from "./generated/plugins/StoreContents";
import type { components as TrackingPixels } from "./generated/plugins/TrackingPixels";

type Schemas<C extends { schemas: object }, P extends string> = {
  [K in keyof C["schemas"] as K extends `extension.${infer R}` ? R : never]: Record<P, C["schemas"][K]>;
};

/** Dữ liệu plugin thêm vào tài nguyên, theo schema `extension.<resource>` plugin công bố (G47): resource → id plugin → kiểu. */
export type Extensions = Schemas<EInvoice, "vani.einvoice"> &
  Schemas<Loyalty, "vani.loyalty"> &
  Schemas<Preorder, "vani.preorder"> &
  Schemas<PromotionRules, "vani.promotion-rules"> &
  Schemas<ScarcitySignals, "vani.scarcity-signals"> &
  Schemas<SizeChart, "vani.size-chart"> &
  Schemas<StoreContents, "vani.store-contents"> &
  Schemas<TrackingPixels, "vani.tracking-pixels">;

/** `extensions[plugin]` của một tài nguyên; plugin tắt hoặc không có gì để thêm → undefined. */
export function extensionOf<R extends keyof Extensions, P extends keyof Extensions[R] & string>(
  item: { extensions?: Record<string, unknown> },
  _resource: R,
  plugin: P,
): Extensions[R][P] | undefined {
  return item.extensions?.[plugin] as Extensions[R][P] | undefined;
}

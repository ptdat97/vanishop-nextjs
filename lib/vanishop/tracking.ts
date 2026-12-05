import "server-only";

import { cache } from "react";
import { cached, pluginApi, unwrap } from "./client";
import { VaniApiError } from "./errors";
import type { paths } from "./generated/plugins/TrackingPixels";

/**
 * Đo lường (plugin `vani.tracking-pixels`, G41): cấu hình và script `tracking.js` dùng chung với Blade; dữ liệu sự kiện
 * dạng GA4 có sẵn ở `extensions["vani.tracking-pixels"]` của sản phẩm, thẻ sản phẩm, giỏ, đơn.
 */
export const TRACKING_PLUGIN = "vani.tracking-pixels";

export type TrackingSetup = paths["/config"]["get"]["responses"][200]["content"]["application/json"]["data"];

/** Cấu hình đo lường; plugin tắt (404) → null. */
export const getTracking = cache(async (): Promise<TrackingSetup | null> => {
  try {
    return unwrap(await pluginApi<paths>("/x/vani-tracking-pixels").GET("/config", { fetch: cached(["tracking"], 300) })).data;
  } catch (error) {
    if (error instanceof VaniApiError && error.status === 404) return null;
    throw error;
  }
});

import "server-only";

import { headers } from "next/headers";
import { clientOf, pluginApi, unwrap } from "./client";
import { VaniApiError } from "./errors";
import { extensionOf } from "./extensions";
import type { paths } from "./generated/plugins/Loyalty";
import { currentMarket } from "./market";
import { customerToken } from "./session";

/**
 * Plugin `vani.loyalty`: hạng và điểm của khách đăng nhập (trang `/tai-khoan/diem-thuong`). Đổi điểm ở checkout là trường
 * `quote.extra_fields` nên không cần mã riêng.
 */
export const LOYALTY_PLUGIN = "vani.loyalty";

export type LoyaltySummary = paths["/me"]["get"]["responses"]["200"]["content"]["application/json"]["data"];
export type LoyaltyLedger = paths["/me/ledger"]["get"]["responses"]["200"]["content"]["application/json"];

/** Tổng quan và một trang lịch sử điểm; chưa đăng nhập / token hết hạn → null. */
export async function getLoyalty(page: number): Promise<{ summary: LoyaltySummary; ledger: LoyaltyLedger } | null> {
  const token = await customerToken();
  if (!token) return null;
  const api = pluginApi<paths>("/x/vani-loyalty", {
    customerToken: token,
    client: clientOf(await headers()),
    market: await currentMarket(),
  });
  try {
    const [summary, ledger] = await Promise.all([api.GET("/me"), api.GET("/me/ledger", { params: { query: { page } } })]);
    return { summary: unwrap(summary).data, ledger: unwrap(ledger) };
  } catch (error) {
    if (error instanceof VaniApiError && error.status === 401) return null;
    throw error;
  }
}

/** Điểm dự kiến ở trang sản phẩm: `extensions["vani.loyalty"]` (theo hạng thấp nhất — trang cache chung). */
export function estimatedPoints(product: { extensions?: Record<string, unknown> }): number | null {
  return extensionOf(product, "product", LOYALTY_PLUGIN)?.estimated_points || null;
}

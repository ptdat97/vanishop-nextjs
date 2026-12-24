import "server-only";

import { headers } from "next/headers";
import { clientOf, storefrontApi, unwrap } from "./client";
import { VaniApiError } from "./errors";
import type { paths } from "./generated/storefront";
import { currentMarket } from "./market";
import { customerToken } from "./session";

export type MemberPrices = paths["/me/prices"]["get"]["responses"]["200"]["content"]["application/json"]["data"];

/** Giới hạn mỗi lần hỏi (VaniShop xử lý 100 id biến thể, 100 id sản phẩm). */
export const MEMBER_PRICE_LIMIT = 100;

/**
 * Giá riêng của khách đăng nhập (`GET /me/prices`, G33 đóng ở Core 0.5.162): biến thể có giá theo nhóm thấp hơn giá chung,
 * và khoảng giá của sản phẩm khi cửa hàng ẩn giá với khách chưa đăng nhập. Chưa đăng nhập/token hết hạn → null.
 */
export async function getMemberPrices(variantIds: number[], productIds: number[]): Promise<MemberPrices | null> {
  const token = await customerToken();
  if (!token || (variantIds.length === 0 && productIds.length === 0)) return null;
  try {
    const api = storefrontApi({ customerToken: token, client: clientOf(await headers()), market: await currentMarket() });
    return unwrap(
      await api.GET("/me/prices", {
        params: {
          query: {
            "variant_ids[]": variantIds.slice(0, MEMBER_PRICE_LIMIT),
            "product_ids[]": productIds.slice(0, MEMBER_PRICE_LIMIT),
          },
        },
      }),
    ).data;
  } catch (error) {
    if (error instanceof VaniApiError && error.status === 401) return null;
    throw error;
  }
}

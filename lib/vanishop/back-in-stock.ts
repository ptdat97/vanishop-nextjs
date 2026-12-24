import "server-only";

import { headers } from "next/headers";
import { clientOf, pluginApi, unwrap } from "./client";
import { VaniApiError } from "./errors";
import type { paths } from "./generated/plugins/BackInStock";
import { currentMarket } from "./market";
import { customerToken } from "./session";
import { pluginSettings, type Store } from "./store";

/** Plugin `vani.back-in-stock`: khách để lại liên hệ ở SKU hết hàng, nhận một tin khi có hàng lại. */
export const BACK_IN_STOCK_PLUGIN = "vani.back-in-stock";

export type Waiting = paths["/subscriptions"]["get"]["responses"]["200"]["content"]["application/json"]["data"][number];
export type ContactChannels = { email: boolean; phone: boolean };

/** Ô liên hệ cửa hàng nhận (`enabled_channels` của `GET /store`); plugin tắt → null. */
export function contactChannels(store: Store): ContactChannels | null {
  const settings = pluginSettings(store, BACK_IN_STOCK_PLUGIN);
  if (!settings) return null;
  return { email: settings.enabled_channels !== "phone", phone: settings.enabled_channels !== "email" };
}

async function api(token: string | null) {
  return pluginApi<paths>("/x/vani-back-in-stock", {
    customerToken: token,
    client: clientOf(await headers()),
    market: await currentMarket(),
  });
}

export async function subscribe(variantId: number, contact: { email: string | null; phone: string | null }): Promise<void> {
  const token = await customerToken();
  unwrap(await (await api(token)).POST("/subscriptions", { body: { variant_id: variantId, ...contact } }));
}

/** Đăng ký đang chờ và đã báo gần đây của khách; chưa đăng nhập / token hết hạn → null. */
export async function getWaiting(): Promise<Waiting[] | null> {
  const token = await customerToken();
  if (!token) return null;
  try {
    return unwrap(await (await api(token)).GET("/subscriptions")).data;
  } catch (error) {
    if (error instanceof VaniApiError && error.status === 401) return null;
    throw error;
  }
}

export async function cancelWaiting(id: number): Promise<void> {
  unwrap(await (await api(await customerToken())).DELETE("/subscriptions/{subscription}", { params: { path: { subscription: id } } }));
}

/** Huỷ bằng token trong link của tin (`/huy-bao-co-hang?token=…`) — không cần đăng nhập. */
export async function unsubscribe(token: string): Promise<void> {
  unwrap(await (await api(null)).POST("/unsubscribe", { body: { token } }));
}

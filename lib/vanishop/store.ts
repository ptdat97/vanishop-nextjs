import "server-only";

import { formatAmount } from "lib/catalog/money";
import { cache } from "react";
import { cached, storefrontApi, unwrap } from "./client";
import type { paths } from "./generated/storefront";
import { toStorefrontHref } from "./links";

type StoreResponse = paths["/store"]["get"]["responses"]["200"]["content"]["application/json"];
export type Store = StoreResponse["data"];

type MenuResponse = paths["/menus/{location}"]["get"]["responses"]["200"]["content"]["application/json"];
type ApiMenuItem = MenuResponse["data"][number];

export type MenuItem = {
  label: string;
  href: string | null;
  badge: string | null;
  imageUrl: string | null;
  children: MenuItem[];
};

/** Vỏ cửa hàng: tên, ngôn ngữ, tiền tệ, chế độ hiện giá, vị trí menu, đầu/chân trang. */
/** GAP-G10: `theme.settings` không có schema (chỉ `type: object`); các khoá đầu/chân trang đọc theo theme.json của vani-base. */
export type ThemeSettings = Record<string, Record<string, string | null | undefined> | undefined>;

export function themeSettings(store: Store): ThemeSettings {
  return store.theme.settings as ThemeSettings;
}

/** Plugin đang bật có mặt trên storefront (Core 0.5.156, G19): id → cài đặt công khai; null khi plugin tắt. */
export function pluginSettings(store: Store, pluginId: string): Record<string, unknown> | null {
  return (store.plugins[pluginId] as Record<string, unknown> | undefined) ?? null;
}

/**
 * Ngưỡng miễn phí giao đã định dạng cho trang sản phẩm (`vani.shipping-flat-rate`, G20), cùng điều kiện với slot Blade:
 * plugin bật, `progress_enabled` và `progress_on_pdp` bật, `free_over` > 0. Không hiện → null.
 */
export function freeShippingThreshold(store: Store): string | null {
  const settings = pluginSettings(store, "vani.shipping-flat-rate");
  const freeOver = Number(settings?.free_over);
  if (!settings || settings.progress_enabled !== true || settings.progress_on_pdp !== true || !(freeOver > 0)) return null;
  return formatAmount(freeOver, store.currency);
}

export const getStore = cache(async (locale?: string): Promise<Store> => {
  return unwrap(await storefrontApi({ locale }).GET("/store", { fetch: cached(["store"]) })).data;
});

/** Menu đã xuất bản của một vị trí; chưa xuất bản → []. Link đã đổi về đường dẫn của storefront này. */
export const getMenu = cache(async (location: string, locale?: string): Promise<MenuItem[]> => {
  const result = await storefrontApi({ locale }).GET("/menus/{location}", {
    params: { path: { location } },
    fetch: cached(["menus", `menu:${location}`]),
  });
  return unwrap(result).data.map(toMenuItem);
});

function toMenuItem(item: ApiMenuItem): MenuItem {
  return {
    label: item.label,
    href: toStorefrontHref(item.url),
    badge: item.badge ?? null,
    imageUrl: item.image_url ?? null,
    children: (item.children ?? []).map((child) => toMenuItem(child as ApiMenuItem)),
  };
}

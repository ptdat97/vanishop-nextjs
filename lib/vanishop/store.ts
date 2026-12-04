import "server-only";

import { cache } from "react";
import { cached, storefrontApi } from "./client";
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

export const getStore = cache(async (locale?: string): Promise<Store> => {
  const { data } = await storefrontApi({ locale }).get("/store", { init: cached(["store"]) });
  return data.data;
});

/** Menu đã xuất bản của một vị trí; chưa xuất bản → []. Link đã đổi về đường dẫn của storefront này. */
export const getMenu = cache(async (location: string, locale?: string): Promise<MenuItem[]> => {
  const { data } = await storefrontApi({ locale }).get("/menus/{location}", {
    path: { location },
    init: cached(["menus", `menu:${location}`]),
  });
  return data.data.map(toMenuItem);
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

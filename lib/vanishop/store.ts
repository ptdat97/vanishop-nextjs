import "server-only";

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
/**
 * Khoá cài đặt theme mà storefront này đọc. Khoá, kiểu, nhãn do theme đang bật công bố ở
 * `GET /store/theme-settings/schema` (Core 0.5.171, G10); contract test kiểm từng khoá có trong schema và dữ liệu khớp
 * schema. Theme khác không có khoá → giá trị thiếu, giao diện bỏ phần đó.
 */
export const THEME_SETTING_KEYS = {
  footer: [
    "contact_phone",
    "contact_email",
    "contact_address",
    "facebook_url",
    "instagram_url",
    "tiktok_url",
    "youtube_url",
    "zalo_url",
    "payment_methods",
    "copyright",
  ],
} as const;

type SettingKeys = typeof THEME_SETTING_KEYS;
export type ThemeSettings = { [Section in keyof SettingKeys]?: Partial<Record<SettingKeys[Section][number], string | null>> };

export function themeSettings(store: Store): ThemeSettings {
  return store.theme.settings as ThemeSettings;
}

/** Plugin đang bật có mặt trên storefront (Core 0.5.156, G19): id → cài đặt công khai; null khi plugin tắt. */
export function pluginSettings(store: Store, pluginId: string): Record<string, unknown> | null {
  return (store.plugins[pluginId] as Record<string, unknown> | undefined) ?? null;
}

/**
 * Thanh thông báo đầu trang (`vani.store-contents` 1.2.0, Core 0.5.195): `extensions["vani.store-contents"].announcement`
 * của `GET /store`, cùng dữ liệu slot Blade `layout.body_start` dùng. Dòng là HTML nội dòng VaniShop đã làm sạch. Plugin
 * tắt, thanh tắt, ngoài khung giờ hoặc không có dòng → null. Theme không còn dòng thông báo riêng.
 */
export type Announcement = {
  lines: string[];
  pause_ms: number;
  fade_ms: number;
  bg: string | null;
  fg: string | null;
  /** Mốc kết thúc (Unix giây) hoặc null. */
  until: number | null;
};

export function storeAnnouncement(store: Store): Announcement | null {
  const data = store.extensions?.["vani.store-contents"] as { announcement?: Announcement } | undefined;
  return data?.announcement?.lines.length ? data.announcement : null;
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

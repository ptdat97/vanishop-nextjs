import "server-only";

import { getStore, storeLanguages } from "lib/vanishop/store";
import type { Metadata } from "next";
import { DEFAULT_LOCALE, localizeHref, type Locale } from "./paths";
import { getLocale, localHref } from "./server";

type Alternates = Pick<Metadata, "alternates" | "robots">;

/**
 * Canonical và hreflang của trang công khai, cùng luật với Blade (`PageAlternates`, ADR-038 §5–7): đã dịch → canonical tự trỏ,
 * hreflang cho mọi ngôn ngữ đã dịch + `x-default`; chưa dịch ở ngôn ngữ đang xem → `noindex`, canonical về bản ngôn ngữ mặc định.
 * Chỉ giữ `?page=` từ trang 2.
 *
 * @param paths đường dẫn nội bộ (tiếng Việt) dùng cho mọi ngôn ngữ, hoặc riêng theo ngôn ngữ khi slug khác nhau
 * @param translated ngôn ngữ đã có nội dung; bỏ trống → mọi ngôn ngữ cửa hàng bật
 */
export async function pageAlternates(
  paths: string | Partial<Record<string, string>>,
  page = 1,
  translated?: string[],
): Promise<Alternates> {
  const [store, locale] = await Promise.all([getStore(), getLocale()]);
  const url = (code: Locale) => {
    const path = typeof paths === "string" ? paths : paths[code];
    return path === undefined ? undefined : localizeHref(path, code) + (page > 1 ? `?page=${page}` : "");
  };
  if (translated && !translated.includes(locale)) {
    return { alternates: { canonical: url(DEFAULT_LOCALE) }, robots: { index: false, follow: true } };
  }
  const languages: Record<string, string> = {};
  for (const { code } of storeLanguages(store)) {
    const href = url(code);
    if (href !== undefined && (translated?.includes(code) ?? true)) languages[code] = href;
  }
  const several = Object.keys(languages).length > 1;
  if (several && languages[DEFAULT_LOCALE]) languages["x-default"] = languages[DEFAULT_LOCALE];
  return { alternates: { canonical: url(locale), ...(several ? { languages } : {}) } };
}

/**
 * Trang nội dung của plugin (bài viết, trang, lookbook): API chưa cho biết đã dịch ở ngôn ngữ nào và slug ở ngôn ngữ kia (G53) →
 * chỉ canonical tự trỏ, không hreflang.
 */
export async function ownCanonical(path: string, page = 1): Promise<Alternates> {
  return { alternates: { canonical: (await localHref(path)) + (page > 1 ? `?page=${page}` : "") } };
}

/** Đường dẫn nội bộ theo ngôn ngữ, từ `slugs`. */
export function slugPaths(prefix: string, item: { slugs?: Partial<Record<string, string>> }): Partial<Record<Locale, string>> {
  return Object.fromEntries(Object.entries(item.slugs ?? {}).map(([code, slug]) => [code, `${prefix}/${slug}`]));
}

/** Trang có slug và bản dịch theo ngôn ngữ (`slugs`, `locales` của sản phẩm, danh mục, bộ sưu tập). */
export function slugAlternates(
  prefix: string,
  item: { slug: string; slugs?: Partial<Record<string, string>>; locales?: string[] },
  page = 1,
): Promise<Alternates> {
  const paths = slugPaths(prefix, item);
  return pageAlternates(Object.keys(paths).length ? paths : `${prefix}/${item.slug}`, page, item.locales);
}

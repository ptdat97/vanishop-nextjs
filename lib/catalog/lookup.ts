import { localHref } from "lib/i18n/server";
import type { Lookup } from "lib/vanishop/catalog";
import { notFound, permanentRedirect } from "next/navigation";
import type { SearchParams } from "./listing-params";

/** Dữ liệu khi tìm thấy; null cho mọi trường hợp khác (dùng ở generateMetadata). */
export function foundData<T>(result: Lookup<T> | null): T | null {
  return result?.kind === "found" ? result.data : null;
}

/**
 * Trang catalog theo slug: slug cũ, hoặc slug gốc mở ở ngôn ngữ có slug riêng (ADR-038 §4) → chuyển hướng vĩnh viễn sang slug
 * hiện tại, giữ query (bộ lọc, `?sku=`) như trang Blade; không tồn tại → notFound(). Sản phẩm ngừng bán trả về cho trang tự dựng (chỉ `/products/{slug}` có).
 */
export async function resolvePage<T extends { slug: string }>(
  slug: string,
  result: Lookup<T> | null,
  path: (slug: string) => string,
  query: SearchParams = {},
): Promise<Exclude<Lookup<T>, { kind: "moved" }>> {
  if (result === null) notFound();
  if (result.kind === "moved") permanentRedirect(await localHref(withQuery(path(result.slug), query)));
  if (result.kind === "found") await redirectToSlug(slug, result.data.slug, path, query);
  return result;
}

/** Trang mở bằng slug khác slug chính của ngôn ngữ đang xem → chuyển hướng vĩnh viễn. */
export async function redirectToSlug(
  slug: string,
  current: string,
  path: (slug: string) => string,
  query: SearchParams = {},
): Promise<void> {
  if (slug !== current) permanentRedirect(await localHref(withQuery(path(current), query)));
}

export function withQuery(path: string, query: SearchParams): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    for (const item of Array.isArray(value) ? value : value === undefined ? [] : [value]) search.append(key, item);
  }
  const qs = search.toString();
  return qs ? `${path}?${qs}` : path;
}

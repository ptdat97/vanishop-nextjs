import type { Lookup } from "lib/vanishop/catalog";
import { notFound, permanentRedirect } from "next/navigation";
import type { SearchParams } from "./listing-params";

/** Dữ liệu khi tìm thấy; null cho mọi trường hợp khác (dùng ở generateMetadata). */
export function foundData<T>(result: Lookup<T> | null): T | null {
  return result?.kind === "found" ? result.data : null;
}

/**
 * Trang catalog theo slug: slug cũ → chuyển hướng vĩnh viễn sang slug hiện tại, giữ query (bộ lọc, `?sku=`) như trang
 * Blade; không tồn tại → notFound(). Sản phẩm ngừng bán trả về cho trang tự dựng (chỉ `/products/{slug}` có).
 */
export function resolvePage<T>(
  result: Lookup<T> | null,
  path: (slug: string) => string,
  query: SearchParams = {},
): Exclude<Lookup<T>, { kind: "moved" }> {
  if (result === null) notFound();
  if (result.kind === "moved") permanentRedirect(withQuery(path(result.slug), query));
  return result;
}

export function withQuery(path: string, query: SearchParams): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    for (const item of Array.isArray(value) ? value : value === undefined ? [] : [value]) search.append(key, item);
  }
  const qs = search.toString();
  return qs ? `${path}?${qs}` : path;
}

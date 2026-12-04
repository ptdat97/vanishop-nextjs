/**
 * Tham số trang danh sách (cùng khoá query với Blade và Storefront API — PLAN D2): `q`, `brand=a,b`, `opt[color]=x,y`,
 * `attr[material]=…`, `price_min`, `price_max`, `sort`, `page`. Không phụ thuộc Next.js để test đơn vị.
 */

export type SearchParams = Record<string, string | string[] | undefined>;

export type ListingQuery = {
  q?: string;
  brand?: string;
  opt?: Record<string, string>;
  attr?: Record<string, string>;
  price_min?: number;
  price_max?: number;
  sort?: "newest" | "code" | "price_asc" | "price_desc";
  page?: number;
  per_page?: number;
};

export const SORTS = ["newest", "price_asc", "price_desc"] as const;

function first(value: string | string[] | undefined): string | undefined {
  const v = Array.isArray(value) ? value[0] : value;
  return v === undefined || v === "" ? undefined : v;
}

function positiveInt(value: string | undefined): number | undefined {
  if (value === undefined || !/^\d{1,12}$/.test(value)) return undefined;
  return Number(value);
}

/** searchParams của trang → query `/products` (bỏ giá trị lạ; API vẫn validate lại). */
export function toListingQuery(params: SearchParams, perPage = 24): ListingQuery {
  const query: ListingQuery = { per_page: perPage };
  const q = first(params.q);
  if (q) query.q = q.slice(0, 200);
  const brand = first(params.brand);
  if (brand) query.brand = brand;
  for (const [key, raw] of Object.entries(params)) {
    const match = /^(opt|attr)\[([a-z0-9_-]{1,64})\]$/i.exec(key);
    const value = first(raw);
    if (match && value) {
      const group = match[1] as "opt" | "attr";
      (query[group] ??= {})[match[2]!] = value;
    }
  }
  const min = positiveInt(first(params.price_min));
  const max = positiveInt(first(params.price_max));
  if (min !== undefined) query.price_min = min;
  if (max !== undefined) query.price_max = max;
  const sort = first(params.sort);
  if (sort && (SORTS as readonly string[]).includes(sort)) query.sort = sort as ListingQuery["sort"];
  const page = positiveInt(first(params.page));
  if (page && page > 1) query.page = Math.min(page, 1000);
  return query;
}

/** `param` của bộ lọc API (`brand`, `opt.color`, `attr.material`) → khoá query (`brand`, `opt[color]`, `attr[material]`). */
export function filterKey(param: string): string {
  const dot = param.indexOf(".");
  return dot === -1 ? param : `${param.slice(0, dot)}[${param.slice(dot + 1)}]`;
}

export function selectedValues(params: SearchParams, param: string): string[] {
  return (first(params[filterKey(param)]) ?? "").split(",").filter(Boolean);
}

/** URL của trang khi bật/tắt một giá trị lọc; luôn về trang 1. */
export function toggleFilterHref(pathname: string, params: SearchParams, param: string, value: string): string {
  const key = filterKey(param);
  const current = selectedValues(params, param);
  const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
  return hrefWith(pathname, params, { [key]: next.length ? next.join(",") : undefined, page: undefined });
}

/** URL giữ tham số hiện có, ghi đè/bỏ các khoá trong `changes`. */
export function hrefWith(pathname: string, params: SearchParams, changes: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    const v = first(value);
    if (v !== undefined && !(key in changes)) search.set(key, v);
  }
  for (const [key, value] of Object.entries(changes)) {
    if (value !== undefined && value !== "") search.set(key, value);
  }
  const query = search.toString().replace(/%5B/g, "[").replace(/%5D/g, "]").replace(/%2C/g, ",");
  return query ? `${pathname}?${query}` : pathname;
}

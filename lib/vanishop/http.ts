/** Dựng URL cho Storefront API (không phụ thuộc Next.js để test đơn vị được). */

export type QueryValue = string | number | boolean | null | undefined | (string | number)[];
export type QueryParams = Record<string, QueryValue | Record<string, QueryValue>>;

/** Thay `{name}` trong đường dẫn mẫu; thiếu tham số là lỗi lập trình. */
export function fillPath(template: string, params: Record<string, string | number> = {}): string {
  return template.replace(/\{([^}]+)\}/g, (_, name: string) => {
    const value = params[name];
    if (value === undefined) throw new Error(`Thiếu tham số path "${name}" cho ${template}`);
    return encodeURIComponent(String(value));
  });
}

/**
 * Query theo quy ước Storefront API (api.md §3): danh sách nối bằng dấu phẩy (`brand=a,b`), nhóm lồng một cấp
 * (`opt[color]=white,black`). Bỏ giá trị rỗng.
 */
export function buildQuery(query: QueryParams | undefined): string {
  if (!query) return "";
  const parts: string[] = [];
  const push = (key: string, value: QueryValue) => {
    if (value === undefined || value === null || value === "") return;
    if (Array.isArray(value)) {
      if (value.length === 0) return;
      value = value.join(",");
    }
    parts.push(`${encodeURIComponent(key).replace(/%5B/g, "[").replace(/%5D/g, "]")}=${encodeURIComponent(String(value))}`);
  };
  for (const [key, value] of Object.entries(query)) {
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      for (const [sub, subValue] of Object.entries(value)) push(`${key}[${sub}]`, subValue);
    } else {
      push(key, value);
    }
  }
  return parts.length ? `?${parts.join("&")}` : "";
}

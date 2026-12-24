/** Lịch sử xem lưu trong trình duyệt (như plugin `vani.recently-viewed`: không lưu ở server). */
export const RECENT_KEY = "vs_recently_viewed";
export const RECENT_LIMIT = 20;

/** Đưa sản phẩm vừa xem lên đầu, bỏ trùng, giữ tối đa `limit`. */
export function pushRecent(ids: number[], id: number, limit = RECENT_LIMIT): number[] {
  return [id, ...ids.filter((x) => x !== id)].slice(0, limit);
}

export function parseRecent(raw: string | null): number[] {
  try {
    const value: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(value) ? value.filter((x): x is number => Number.isInteger(x) && x > 0) : [];
  } catch {
    return [];
  }
}

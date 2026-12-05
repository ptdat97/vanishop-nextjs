/**
 * Danh sách yêu thích của khách vãng lai trong trình duyệt (như wishlist.js của plugin `vani.wishlist`): tối đa 100 id,
 * gộp vào tài khoản bằng `POST /x/vani-wishlist/items/merge` khi đăng nhập rồi xoá bản cục bộ.
 */
export const WISHLIST_KEY = "vani.wishlist";
export const WISHLIST_MAX = 100;

export function parseWishlist(raw: string | null): number[] {
  try {
    const parsed: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(parsed)
      ? [...new Set(parsed.map(Number).filter((id) => Number.isInteger(id) && id > 0))].slice(0, WISHLIST_MAX)
      : [];
  } catch {
    return [];
  }
}

export function toggleWishlist(list: number[], productId: number, wanted: boolean): number[] {
  const rest = list.filter((id) => id !== productId);
  return (wanted ? [productId, ...rest] : rest).slice(0, WISHLIST_MAX);
}

export function readLocalWishlist(): number[] {
  try {
    return parseWishlist(localStorage.getItem(WISHLIST_KEY));
  } catch {
    return [];
  }
}

export function writeLocalWishlist(list: number[]): void {
  try {
    if (list.length) localStorage.setItem(WISHLIST_KEY, JSON.stringify(list.slice(0, WISHLIST_MAX)));
    else localStorage.removeItem(WISHLIST_KEY);
  } catch {
    // Trình duyệt chặn lưu trữ: bỏ qua.
  }
}

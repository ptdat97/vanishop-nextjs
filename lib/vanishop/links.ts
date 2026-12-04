import { vanishopOrigin } from "./config";

/**
 * Chuyển link do API trả về thành đường dẫn của storefront này.
 *
 * Next.js dùng cùng scheme URL với Blade (PLAN D2), nên chỉ cần bỏ origin của VaniShop. Link ngoài (khác origin) giữ nguyên.
 * GAP-G8: API trả URL tuyệt đối theo host của VaniShop (`http://vanishop.test/danh-muc/...`), headless phải tự bỏ origin.
 */
export function toStorefrontHref(url: string | null | undefined, origin: string = vanishopOrigin()): string | null {
  if (!url) return null;
  if (url.startsWith("/") && !url.startsWith("//")) return url;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.origin !== new URL(origin).origin) return url;
  return `${parsed.pathname}${parsed.search}${parsed.hash}` || "/";
}

export function isExternalHref(href: string): boolean {
  return /^[a-z][a-z0-9+.-]*:/i.test(href);
}

/** Origin của chính storefront Next.js (dùng cho metadataBase, link tuyệt đối). */
export function storefrontOrigin(): string {
  return (process.env.STOREFRONT_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

/**
 * Chuyển link do API trả về thành đường dẫn của storefront này (link `next/link` nội bộ).
 *
 * VaniShop đặt `VANI_STOREFRONT_URL` = `STOREFRONT_URL` của Next (G36, Core 0.5.164): URL storefront trong API là URL tuyệt
 * đối trên origin của chính Next, cùng sơ đồ đường dẫn với Blade (PLAN D2) → bỏ origin. Origin khác (kể cả host VaniShop —
 * nghĩa là VaniShop chưa cấu hình) giữ nguyên như link ngoài.
 */
export function toStorefrontHref(url: string | null | undefined, origin: string = storefrontOrigin()): string | null {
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

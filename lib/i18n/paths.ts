/**
 * Đường dẫn storefront theo ngôn ngữ, cùng bảng với VaniShop (`config/vanishop.php` → `locale.paths` và tiền tố trang của
 * plugin, ADR-038). Thư mục `app/` dùng đường dẫn tiếng Việt; `proxy.ts` đổi `/en/products/x` về `/san-pham/x`.
 */
export const LOCALES = ["vi", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "vi";

/** Header nội bộ `proxy.ts` gắn cho trang, server action và route handler; giá trị từ trình duyệt luôn bị ghi đè. */
export const LOCALE_HEADER = "x-vs-locale";

/** Tiếng Việt → tiếng Anh; `*` là một đoạn bất kỳ (slug, id, token). Dòng cụ thể đứng trước dòng có `*`. */
const PATHS: readonly (readonly [vi: string, en: string])[] = [
  ["/", "/"],
  ["/danh-muc", "/categories"],
  ["/danh-muc/*", "/category/*"],
  ["/bo-suu-tap", "/collections"],
  ["/bo-suu-tap/*", "/collections/*"],
  ["/thuong-hieu", "/brands"],
  ["/thuong-hieu/*", "/brands/*"],
  ["/tim-kiem", "/search"],
  ["/san-pham/*", "/products/*"],
  ["/gio-hang", "/cart"],
  ["/thanh-toan", "/checkout"],
  ["/don-hang/*", "/orders/*"],
  ["/tra-cuu-don", "/track-order"],
  ["/tai-khoan", "/account"],
  ["/tai-khoan/dang-nhap", "/account/login"],
  ["/tai-khoan/dang-nhap/sdt", "/account/login/phone"],
  ["/tai-khoan/dang-nhap/sdt/nhap-ma", "/account/login/phone/code"],
  ["/tai-khoan/dang-ky", "/account/register"],
  ["/tai-khoan/dang-ky/nhap-ma", "/account/register/code"],
  ["/tai-khoan/dang-ky/xac-minh/*", "/account/register/verify/*"],
  ["/tai-khoan/quen-mat-khau", "/account/forgot-password"],
  ["/tai-khoan/dat-lai-mat-khau/*", "/account/reset-password/*"],
  ["/tai-khoan/don-hang", "/account/orders"],
  ["/tai-khoan/don-hang/*", "/account/orders/*"],
  ["/tai-khoan/dia-chi", "/account/addresses"],
  ["/tai-khoan/dia-chi/them", "/account/addresses/new"],
  ["/tai-khoan/dia-chi/*/sua", "/account/addresses/*/edit"],
  ["/tai-khoan/ho-so", "/account/profile"],
  ["/tai-khoan/xac-minh-email/*", "/account/verify-email/*"],
  ["/tai-khoan/xoa", "/account/delete"],
  // Trang của plugin.
  ["/tai-khoan/bao-co-hang", "/account/back-in-stock"],
  ["/tai-khoan/diem-thuong", "/account/rewards"],
  ["/tai-khoan/ma-giam-gia", "/account/vouchers"],
  ["/tai-khoan/yeu-thich", "/account/wishlist"],
  ["/huy-bao-co-hang", "/back-in-stock-unsubscribe"],
  ["/combo", "/bundles"],
  ["/trang/*", "/pages/*"],
  ["/tin-tuc", "/news"],
  ["/tin-tuc/*", "/news/*"],
  ["/lookbook", "/lookbook"],
  ["/lookbook/*", "/lookbook/*"],
  ["/uu-dai", "/deals"],
  ["/yeu-thich", "/wishlist"],
  // Link huỷ nhận tin (`VANI_CUSTOMER_UNSUBSCRIBE_URL`), chỉ có ở storefront ngoài.
  ["/huy-nhan-tin/*", "/unsubscribe/*"],
];

function match(pattern: string, path: string): string[] | null {
  const expected = pattern.split("/");
  const actual = path.split("/");
  if (expected.length !== actual.length) return null;
  const values: string[] = [];
  for (const [index, part] of expected.entries()) {
    if (part === "*" && actual[index]) values.push(actual[index]);
    else if (part !== actual[index]) return null;
  }
  return values;
}

function translate(path: string, from: 0 | 1, to: 0 | 1): string | null {
  const clean = path.replace(/\/+$/, "") || "/";
  for (const row of PATHS) {
    const values = match(row[from], clean);
    if (values) return row[to].replace(/\*/g, () => values.shift()!);
  }
  return null;
}

/** `/en/products/x` → `{ locale: "en", rest: "/products/x" }`; không có tiền tố → ngôn ngữ mặc định. */
export function splitLocale(pathname: string): { locale: Locale; rest: string } {
  if (pathname === "/en" || pathname.startsWith("/en/")) return { locale: "en", rest: pathname.slice(3) || "/" };
  return { locale: DEFAULT_LOCALE, rest: pathname };
}

/** Đường dẫn trên thanh địa chỉ → đường dẫn trong `app/`; đường dẫn `/en` không có trong bảng → null (404 như VaniShop). */
export function internalPath(pathname: string): string | null {
  const { locale, rest } = splitLocale(pathname);
  if (locale === DEFAULT_LOCALE || rest.startsWith("/api/")) return rest;
  return translate(rest, 1, 0);
}

/**
 * Link nội bộ (viết theo đường dẫn tiếng Việt) → link của ngôn ngữ đang xem, giữ query và hash. Link ngoài, link tương đối
 * (`?trang=2`), link đã có tiền tố ngôn ngữ và đường dẫn lạ giữ nguyên.
 */
export function localizeHref(href: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE || !href.startsWith("/") || href.startsWith("//")) return href;
  const [, path = "/", suffix = ""] = /^([^?#]*)(.*)$/.exec(href)!;
  if (splitLocale(path).locale !== DEFAULT_LOCALE) return href;
  if (path.startsWith("/api/")) return `/${locale}${href}`;
  const translated = translate(path, 0, 1);
  if (translated === null) return href;
  return `/${locale}${translated === "/" ? "" : translated}${suffix}`;
}

/** Cùng trang ở ngôn ngữ khác, từ đường dẫn đang mở. */
export function switchLocale(pathname: string, to: Locale): string {
  return localizeHref(internalPath(pathname) ?? "/", to);
}

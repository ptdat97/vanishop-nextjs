import { DEFAULT_LOCALE, LOCALE_HEADER, internalPath, splitLocale } from "lib/i18n/paths";
import { localeEnabled } from "lib/vanishop/enabled-locales";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Ngôn ngữ theo tiền tố đường dẫn (ADR-038): `/en/products/x` dựng bằng trang `/san-pham/x`, kèm header ngôn ngữ cho trang, server
 * action và `/en/api/…`. Ngôn ngữ đang tắt trong Admin hoặc đường dẫn không có trong bảng → 404 như VaniShop.
 */
export async function proxy(request: NextRequest) {
  const { locale } = splitLocale(request.nextUrl.pathname);
  const headers = new Headers(request.headers);
  headers.set(LOCALE_HEADER, locale);
  if (locale === DEFAULT_LOCALE) return NextResponse.next({ request: { headers } });

  const enabled = await localeEnabled(locale);
  if (!enabled) headers.set(LOCALE_HEADER, DEFAULT_LOCALE);
  const url = request.nextUrl.clone();
  url.pathname = (enabled ? internalPath(request.nextUrl.pathname) : null) ?? "/_not-found";
  return NextResponse.rewrite(url, { request: { headers } });
}

export const config = { matcher: ["/((?!_next/|favicon.ico).*)"] };

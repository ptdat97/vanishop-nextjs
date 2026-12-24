import "server-only";

import { STOREFRONT_API_PREFIX, storefrontKey, vanishopOrigin } from "./config";

const TTL = 60_000;
let known: { codes: string[]; at: number } | null = null;

/**
 * Ngôn ngữ có đang bật trong Admin không (`GET /store` → `locale.supported`), nhớ 60 giây trong tiến trình vì `proxy.ts` hỏi ở mọi
 * request `/en`. VaniShop không trả lời → dùng kết quả cũ; chưa từng có kết quả → coi là bật, trang tự báo lỗi.
 */
export async function localeEnabled(locale: string): Promise<boolean> {
  if (!known || Date.now() - known.at > TTL) {
    try {
      const key = storefrontKey();
      const response = await fetch(`${vanishopOrigin()}${STOREFRONT_API_PREFIX}/store`, {
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(3000),
        headers: { Accept: "application/json", ...(key ? { "X-Vani-Storefront-Key": key } : {}) },
      });
      if (!response.ok) throw new Error(`GET /store ${response.status}`);
      const body = (await response.json()) as { data: { locale: { supported: { code: string }[] } } };
      known = { codes: body.data.locale.supported.map(({ code }) => code), at: Date.now() };
    } catch {
      if (known) known.at = Date.now();
    }
  }
  return known?.codes.includes(locale) ?? true;
}

import "server-only";

import { headers } from "next/headers";
import { cache } from "react";
import { en } from "./en";
import { DEFAULT_LOCALE, LOCALE_HEADER, localizeHref, type Locale } from "./paths";
import { translator, type Messages, type Translate } from "./translate";

/** Ngôn ngữ của request, do `proxy.ts` xác định từ tiền tố đường dẫn. */
export const getLocale = cache(async (): Promise<Locale> => ((await headers()).get(LOCALE_HEADER) === "en" ? "en" : DEFAULT_LOCALE));

/** Bản dịch gửi xuống trình duyệt; tiếng Việt là chính khoá nên không gửi gì. */
export function messagesOf(locale: Locale): Messages | null {
  return locale === "en" ? en : null;
}

export async function getT(): Promise<Translate> {
  return translator(messagesOf(await getLocale()));
}

/** Đường dẫn nội bộ theo ngôn ngữ của request, dùng cho `redirect()`. */
export async function localHref(href: string): Promise<string> {
  return localizeHref(href, await getLocale());
}

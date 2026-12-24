"use client";

import { useLocale, useT } from "lib/i18n/client";
import { localizeHref, switchLocale, type Locale } from "lib/i18n/paths";
import { usePathname, useSearchParams } from "next/navigation";
import { usePageLocales } from "./page-locales";

export type Language = { code: Locale; label: string };

/**
 * Đổi ngôn ngữ, giữ trang và query đang xem. Thẻ `<a>` (tải lại cả trang) vì `lang`, đầu trang và chân trang nằm ở layout gốc.
 * Trang có slug riêng theo ngôn ngữ báo đường dẫn qua `PageLocales`.
 */
export function LanguageSwitcher({ languages }: { languages: Language[] }) {
  const t = useT();
  const current = useLocale();
  const pathname = usePathname();
  const paths = usePageLocales();
  const query = useSearchParams().toString();
  if (languages.length < 2) return null;
  return (
    <nav aria-label={t("Ngôn ngữ")} className="flex gap-3 text-sm" data-language-switcher>
      {languages.map(({ code, label }) => (
        <a
          key={code}
          href={(paths?.[code] ? localizeHref(paths[code], code) : switchLocale(pathname, code)) + (query ? `?${query}` : "")}
          hrefLang={code}
          lang={code}
          aria-current={code === current ? "true" : undefined}
          className="inline-flex min-h-11 items-center hover:underline aria-[current=true]:font-semibold"
        >
          {label}
        </a>
      ))}
    </nav>
  );
}

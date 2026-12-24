"use client";

import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { DEFAULT_LOCALE, localizeHref, type Locale } from "./paths";
import { translator, type MessageKey, type Messages, type Translate, type Vars } from "./translate";

const LocaleContext = createContext<{ locale: Locale; t: Translate }>({ locale: DEFAULT_LOCALE, t: translator(null) });

export function LocaleProvider({ locale, messages, children }: { locale: Locale; messages: Messages | null; children: ReactNode }) {
  const value = useMemo(() => ({ locale, t: translator(messages) }), [locale, messages]);
  return <LocaleContext value={value}>{children}</LocaleContext>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext).locale;
}

export function useT(): Translate {
  return useContext(LocaleContext).t;
}

/** Đổi đường dẫn nội bộ (trang hoặc `/api/…`) sang ngôn ngữ đang xem. */
export function useHref(): (href: string) => string {
  const locale = useLocale();
  return useCallback((href) => localizeHref(href, locale), [locale]);
}

/** Một câu trong thành phần dùng được ở cả server lẫn client. */
export function T({ k, vars }: { k: MessageKey; vars?: Vars }) {
  return useT()(k, vars);
}

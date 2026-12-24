"use client";

import type { Locale } from "lib/i18n/paths";
import { useEffect, useSyncExternalStore } from "react";

type Paths = Partial<Record<Locale, string>>;

let current: Paths | null = null;
const listeners = new Set<() => void>();

function publish(paths: Paths | null): void {
  current = paths;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Đường dẫn (nội bộ) của trang đang mở ở từng ngôn ngữ, khi slug khác nhau — cho nút đổi ngôn ngữ ở đầu/chân trang. */
export function PageLocales({ paths }: { paths: Paths }) {
  const { vi, en } = paths;
  useEffect(() => {
    publish({ vi, en });
    return () => publish(null);
  }, [vi, en]);
  return null;
}

export function usePageLocales(): Paths | null {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}

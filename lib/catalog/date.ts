import type { Locale } from "lib/i18n/paths";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Thời điểm của API là ISO-8601 theo giờ cửa hàng (`2026-12-24T01:30:00+07:00`): in thẳng phần ngày giờ, không qua `Date` — múi giờ
 * của máy chủ Next hay của trình duyệt sẽ làm lệch giờ, có khi lệch ngày. Dạng in theo ngôn ngữ như Blade: `24/12/2026`, `Dec 24, 2026`.
 */
export function storeDate(iso: string, locale: Locale): string {
  const [year, month, day] = iso.slice(0, 10).split("-") as [string, string, string];
  return locale === "en" ? `${MONTHS[Number(month) - 1]} ${Number(day)}, ${year}` : `${day}/${month}/${year}`;
}

export function storeDateTime(iso: string, locale: Locale): string {
  return `${storeDate(iso, locale)} ${iso.slice(11, 16)}`;
}

/** Số nguyên có dấu ngăn hàng nghìn theo ngôn ngữ (tiền thì luôn dùng `formatted` của API). */
export function storeNumber(value: number, locale: Locale): string {
  return value.toLocaleString(locale === "en" ? "en-US" : "vi-VN");
}

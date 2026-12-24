/**
 * Thời điểm của API là ISO-8601 theo giờ cửa hàng (`2026-12-24T01:30:00+07:00`): in thẳng phần ngày giờ, không qua `Date` — múi giờ
 * của máy chủ Next hay của trình duyệt sẽ làm lệch giờ, có khi lệch ngày.
 */
export function storeDate(iso: string): string {
  return iso.slice(0, 10).split("-").reverse().join("/");
}

export function storeDateTime(iso: string): string {
  return `${storeDate(iso)} ${iso.slice(11, 16)}`;
}

"use client";

import type { Announcement } from "lib/vanishop/store";
import { useEffect, useState } from "react";

type Labels = { region: string; previous: string; next: string };

/**
 * Thanh thông báo của `vani.store-contents` (như `announcement.blade.php` + `announcement.js`): nhiều dòng thì tự xoay
 * vòng sau `pause_ms` + `fade_ms` (không hiệu ứng mờ), có nút trước/sau, dừng khi rê chuột, không tự xoay khi hệ điều hành bật "giảm chuyển động". Qua
 * mốc `until` (trang được cache lâu hơn) thì ẩn. Dòng là HTML nội dòng VaniShop đã làm sạch.
 */
export function AnnouncementBar({ announcement, labels }: { announcement: Announcement; labels: Labels }) {
  const { lines, pause_ms: pause, fade_ms: fade, bg, fg, until } = announcement;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [expired, setExpired] = useState(false);
  const many = lines.length > 1;

  useEffect(() => {
    if (until === null) return;
    const left = until * 1000 - Date.now();
    if (left <= 0) return setExpired(true);
    const timer = setTimeout(() => setExpired(true), Math.min(left, 2 ** 31 - 1));
    return () => clearTimeout(timer);
  }, [until]);

  useEffect(() => {
    if (!many || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % lines.length), pause + fade);
    return () => clearInterval(timer);
  }, [many, paused, pause, fade, lines.length]);

  if (expired) return null;
  const step = (delta: number) => setIndex((current) => (current + delta + lines.length) % lines.length);

  return (
    <div
      role="region"
      aria-label={labels.region}
      data-plugin="vani.store-contents"
      className="relative bg-black px-10 py-2 text-center text-xs text-white [&_a]:underline"
      style={{ backgroundColor: bg ?? undefined, color: fg ?? undefined }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <p dangerouslySetInnerHTML={{ __html: lines[index]! }} />
      {many ? (
        <>
          <button type="button" className="absolute inset-y-0 left-2 px-2" aria-label={labels.previous} onClick={() => step(-1)}>
            ‹
          </button>
          <button type="button" className="absolute inset-y-0 right-2 px-2" aria-label={labels.next} onClick={() => step(1)}>
            ›
          </button>
        </>
      ) : null}
    </div>
  );
}

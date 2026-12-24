"use client";

import { useT } from "lib/i18n/client";
import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

/** Đếm ngược tới `at` (ISO 8601), cập nhật mỗi giây — như `countdown.blade.php` của plugin ưu đãi. */
export function Countdown({ at }: { at: string }) {
  const t = useT();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  if (now === null) return <span className="font-medium tabular-nums">…</span>;
  const left = Math.max(0, Math.floor((new Date(at).getTime() - now) / 1000));
  const days = Math.floor(left / 86400);
  const time = `${pad(Math.floor((left % 86400) / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;
  return (
    <time dateTime={at} className="font-medium tabular-nums">
      {days > 0 ? t("{days} ngày ", { days }) : ""}
      {time}
    </time>
  );
}

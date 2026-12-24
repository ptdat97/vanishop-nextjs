"use client";

import { internalPath } from "lib/i18n/paths";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Trang dùng đầu trang tối giản riêng (checkout một trang): không hiện thanh điều hướng/chân trang của site. */
const FOCUSED_PAGES = ["/thanh-toan"];

/** Bọc Navbar/Footer (dựng ở server) — ẩn trên trang thanh toán để khách tập trung đặt hàng, như checkout Blade (0.5.173). */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = internalPath(usePathname()) ?? "";
  return FOCUSED_PAGES.some((page) => pathname === page || pathname.startsWith(`${page}/`)) ? null : children;
}

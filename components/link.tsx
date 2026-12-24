"use client";

import { useHref } from "lib/i18n/client";
import NextLink from "next/link";
import type { ComponentProps } from "react";

/** `next/link` theo ngôn ngữ đang xem: viết `href` theo đường dẫn tiếng Việt, trang `/en` tự đổi sang đường dẫn tiếng Anh. */
export default function Link({ href, ...props }: Omit<ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  return <NextLink href={useHref()(href)} {...props} />;
}

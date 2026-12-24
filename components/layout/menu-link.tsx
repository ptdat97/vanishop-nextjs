import { isExternalHref } from "lib/vanishop/links";
import Link from "components/link";
import type { ReactNode } from "react";

/** Link của menu: đường dẫn nội bộ dùng next/link, link ngoài mở bằng thẻ a. Mục không có link chỉ là nhãn. */
export function MenuLink({
  href,
  className,
  children,
  onClick,
}: {
  href: string | null;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  if (!href) return <span className={className}>{children}</span>;
  if (isExternalHref(href)) {
    return (
      <a href={href} className={className} rel="noopener noreferrer" onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} prefetch className={className} onClick={onClick}>
      {children}
    </Link>
  );
}

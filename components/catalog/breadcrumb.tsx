import { getT } from "lib/i18n/server";
import Link from "components/link";

export type Crumb = { name: string; href?: string };

/** Breadcrumb hiển thị; JSON-LD `BreadcrumbList` đến từ `seo.json_ld` của VaniShop (`SeoJsonLd`). */
export async function Breadcrumb({ items }: { items: Crumb[] }) {
  const t = await getT();
  return (
    <nav aria-label={t("Breadcrumb")} className="mb-4 text-sm text-neutral-500">
      <ol className="flex flex-wrap gap-1">
        {items.map((item, index) => (
          <li key={index} className="flex gap-1">
            {index > 0 ? <span aria-hidden>/</span> : null}
            {item.href && index < items.length - 1 ? (
              <Link href={item.href} className="hover:text-black">
                {item.name}
              </Link>
            ) : (
              <span aria-current={index === items.length - 1 ? "page" : undefined}>{item.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

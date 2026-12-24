import type { MenuItem } from "lib/vanishop/store";
import { MenuLink } from "../menu-link";

const LINKS_PER_COLUMN = 7;

/**
 * Panel mega-menu của mục cấp 1 (`display: "mega"`), rộng hết đầu trang. Cột đầu: mục cấp 2 không có con; mỗi mục cấp 2 có con
 * là một cột; sau cùng là banner ảnh. Mở khi rê chuột hoặc focus bằng bàn phím.
 */
export function MegaMenu({ item }: { item: MenuItem }) {
  const groups = item.children.filter((child) => child.children.length);
  const links = item.children.filter((child) => !child.children.length);
  const columns = Array.from({ length: Math.ceil(links.length / LINKS_PER_COLUMN) }, (_, i) =>
    links.slice(i * LINKS_PER_COLUMN, (i + 1) * LINKS_PER_COLUMN),
  );
  return (
    <div
      data-mega-menu
      className="invisible absolute inset-x-0 top-full z-40 border-y border-neutral-200 bg-white text-sm shadow-sm group-focus-within:visible group-hover:visible before:absolute before:inset-x-0 before:bottom-full before:h-5"
    >
      <div className="mx-auto flex max-h-[calc(100dvh-8rem)] max-w-7xl justify-center gap-10 overflow-y-auto px-6 py-8">
        {columns.map((column, index) => (
          <LinkColumn key={index} items={column} />
        ))}
        {groups.map((group, index) => (
          <div key={`${group.label}-${index}`} className="w-44">
            <MenuLink href={group.href} className="mb-2 block text-xs tracking-wide text-neutral-500 uppercase hover:text-black">
              {group.label}
            </MenuLink>
            <LinkColumn items={group.children} />
          </div>
        ))}
        {item.banners.length ? (
          <ul className="flex shrink-0 gap-4">
            {item.banners.map((banner, index) => {
              const portrait = (banner.image.height ?? 0) >= (banner.image.width ?? 0);
              return (
                <li key={index} className={`${portrait ? "w-44" : "w-64"} ${index ? "max-lg:hidden" : ""}`}>
                  <MenuLink href={banner.href} className="block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={banner.image.url}
                      srcSet={banner.image.srcset || undefined}
                      sizes={portrait ? "176px" : "256px"}
                      width={banner.image.width ?? undefined}
                      height={banner.image.height ?? undefined}
                      alt={banner.label === null ? banner.alt : ""}
                      loading="lazy"
                      className="h-auto w-full rounded"
                    />
                    {banner.label === null ? null : <span className="mt-2 block text-neutral-700">{banner.label}</span>}
                  </MenuLink>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

function LinkColumn({ items }: { items: MenuItem[] }) {
  return (
    <ul className="w-44">
      {items.map((link, index) => (
        <li key={`${link.label}-${index}`}>
          <MenuLink href={link.href} className="block py-1.5 text-neutral-700 hover:text-black hover:underline">
            {link.label}
          </MenuLink>
        </li>
      ))}
    </ul>
  );
}

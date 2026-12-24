import { AccountButton } from "components/account/account-button";
import { CartButton } from "components/cart/cart-button";
import { getT } from "lib/i18n/server";
import { getMenu, storeAnnouncement, storeLanguages, type Store } from "lib/vanishop/store";
import Link from "components/link";
import { Suspense } from "react";
import { AnnouncementBar } from "../announcement-bar";
import { MenuLink } from "../menu-link";
import { MegaMenu } from "./mega-menu";
import MobileMenu from "./mobile-menu";
import Search, { SearchSkeleton } from "./search";

export async function Navbar({ store }: { store: Store }) {
  const t = await getT();
  const [{ items: header }, { items: mobile }] = await Promise.all([getMenu("header"), getMenu("mobile")]);
  const announcement = storeAnnouncement(store);

  return (
    <header>
      {announcement ? (
        <AnnouncementBar
          announcement={announcement}
          labels={{ region: t("Thông báo"), previous: t("Thông báo trước"), next: t("Thông báo sau") }}
        />
      ) : null}
      <nav className="relative flex items-center justify-between p-4 lg:px-6">
        <div className="block flex-none md:hidden">
          <Suspense fallback={null}>
            <MobileMenu menu={mobile.length ? mobile : header} languages={storeLanguages(store)} />
          </Suspense>
        </div>
        <div className="flex w-full items-center">
          <div className="flex w-full md:w-1/3">
            <Link href="/" prefetch className="mr-2 flex w-full items-center justify-center md:w-auto lg:mr-6">
              <span className="text-sm font-semibold tracking-wide uppercase">{store.name}</span>
            </Link>
            {header.length ? (
              <ul className="hidden gap-6 text-sm md:flex md:items-center">
                {header.map((item, index) => (
                  <li key={`${item.label}-${index}`} className={item.mega ? "group" : "group relative"}>
                    <MenuLink href={item.href} className="text-neutral-600 underline-offset-4 hover:text-black hover:underline">
                      {item.label}
                    </MenuLink>
                    {item.mega && (item.children.length || item.banners.length) ? (
                      <MegaMenu item={item} />
                    ) : item.children.length ? (
                      <ul className="invisible absolute top-full left-0 z-40 min-w-48 rounded-md border border-neutral-200 bg-white p-2 shadow-sm group-focus-within:visible group-hover:visible">
                        {item.children.map((child, childIndex) => (
                          <li key={`${child.label}-${childIndex}`}>
                            <MenuLink href={child.href} className="block rounded px-2 py-1 text-neutral-700 hover:bg-neutral-100">
                              {child.label}
                            </MenuLink>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className="hidden justify-center md:flex md:w-1/3">
            <Suspense fallback={<SearchSkeleton />}>
              <Search />
            </Suspense>
          </div>
          <div className="flex justify-end gap-2 md:w-1/3">
            {/* Tài khoản: N3 (cùng URL với Blade). */}
            <AccountButton />
            <CartButton label={t("Giỏ hàng")} />
          </div>
        </div>
      </nav>
    </header>
  );
}

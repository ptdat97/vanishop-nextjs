"use client";

import { Dialog, DialogPanel, Transition, TransitionChild } from "@headlessui/react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import { useT } from "lib/i18n/client";
import type { MenuItem } from "lib/vanishop/store";
import { usePathname, useSearchParams } from "next/navigation";
import { Fragment, Suspense, useEffect, useState } from "react";
import { MenuLink } from "../menu-link";
import { LanguageSwitcher, type Language } from "../language-switcher";
import Search, { SearchSkeleton } from "./search";

export default function MobileMenu({ menu, languages }: { menu: MenuItem[]; languages: Language[] }) {
  const t = useT();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  useEffect(() => {
    const handleResize = () => window.innerWidth > 768 && setIsOpen(false);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => setIsOpen(false), [pathname, searchParams]);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        aria-label={t("Mở menu")}
        className="flex h-11 w-11 items-center justify-center rounded-md border border-neutral-200 text-black transition-colors md:hidden"
      >
        <Bars3Icon className="h-4" />
      </button>
      <Transition show={isOpen}>
        <Dialog onClose={close} className="relative z-50">
          <TransitionChild
            as={Fragment}
            enter="transition-all ease-in-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-all ease-in-out duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
          </TransitionChild>
          <TransitionChild
            as={Fragment}
            enter="transition-all ease-in-out duration-300"
            enterFrom="translate-x-[-100%]"
            enterTo="translate-x-0"
            leave="transition-all ease-in-out duration-200"
            leaveFrom="translate-x-0"
            leaveTo="translate-x-[-100%]"
          >
            <DialogPanel className="fixed inset-0 flex h-full w-full flex-col overflow-y-auto bg-white pb-6">
              <div className="p-4">
                <button
                  className="mb-4 flex h-11 w-11 items-center justify-center rounded-md border border-neutral-200 text-black"
                  onClick={close}
                  aria-label={t("Đóng menu")}
                >
                  <XMarkIcon className="h-6" />
                </button>
                <div className="mb-4 w-full">
                  <Suspense fallback={<SearchSkeleton />}>
                    <Search />
                  </Suspense>
                </div>
                <MobileTree items={menu} onNavigate={close} />
                <div className="mt-6">
                  <LanguageSwitcher languages={languages} />
                </div>
              </div>
            </DialogPanel>
          </TransitionChild>
        </Dialog>
      </Transition>
    </>
  );
}

function MobileTree({ items, onNavigate, depth = 0 }: { items: MenuItem[]; onNavigate: () => void; depth?: number }) {
  if (!items.length) return null;
  return (
    <ul className={depth === 0 ? "flex w-full flex-col" : "ml-4 border-l border-neutral-200 pl-3"}>
      {items.map((item, index) => (
        <li key={`${item.label}-${index}`} className={depth === 0 ? "py-2 text-xl" : "py-1 text-base text-neutral-700"}>
          <MenuLink href={item.href} onClick={onNavigate} className="hover:text-neutral-500">
            {item.label}
          </MenuLink>
          <MobileTree items={item.children} onNavigate={onNavigate} depth={depth + 1} />
        </li>
      ))}
    </ul>
  );
}

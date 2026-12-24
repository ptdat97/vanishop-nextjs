"use client";

import { useHref, useT } from "lib/i18n/client";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import Form from "next/form";
import Link from "components/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useId, useState } from "react";

type Suggestion = { name: string; href: string; image_url?: string | null };
type Suggestions = { products: Suggestion[]; categories: Suggestion[]; brands: Suggestion[] };

const EMPTY: Suggestions = { products: [], categories: [], brands: [] };

/** Ô tìm kiếm gửi tới /tim-kiem (cùng scheme URL với Blade — PLAN D2); gợi ý qua BFF `/api/search/suggestions`. */
export default function Search() {
  const href = useHref();
  const t = useT();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams?.get("q") ?? "");
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<Suggestions>(EMPTY);
  const listId = useId();

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setResult(EMPTY);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(href(`/api/search/suggestions?q=${encodeURIComponent(term)}`), { signal: controller.signal })
        .then((r) => r.json() as Promise<{ data: Suggestions }>)
        .then((body) => setResult(body.data ?? EMPTY))
        .catch(() => undefined);
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q, href]);

  const groups = [
    { label: t("Sản phẩm"), items: result.products },
    { label: t("Danh mục"), items: result.categories },
    { label: t("Thương hiệu"), items: result.brands },
  ].filter((g) => g.items.length > 0);

  return (
    <Form action={href("/tim-kiem")} className="relative w-full max-w-[550px] lg:w-80 xl:w-full" onSubmit={() => setOpen(false)}>
      <input
        type="text"
        name="q"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        placeholder={t("Tìm sản phẩm…")}
        autoComplete="off"
        role="combobox"
        aria-expanded={open && groups.length > 0}
        aria-controls={listId}
        className="text-md w-full rounded-lg border bg-white px-4 py-2 text-black placeholder:text-neutral-500 md:text-sm"
      />
      <div className="absolute top-0 right-0 mr-3 flex h-full items-center">
        <MagnifyingGlassIcon className="h-4" />
      </div>
      {open && groups.length > 0 ? (
        <div id={listId} className="absolute top-full z-20 mt-1 w-full rounded-lg border bg-white p-2 text-sm shadow-lg">
          {groups.map((group) => (
            <div key={group.label} className="py-1">
              <p className="px-2 text-xs text-neutral-500 uppercase">{group.label}</p>
              <ul>
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="flex items-center gap-2 rounded px-2 py-1.5 hover:bg-neutral-100">
                      {item.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.image_url} alt="" className="h-10 w-7 rounded object-cover" />
                      ) : null}
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}
    </Form>
  );
}

export function SearchSkeleton() {
  const t = useT();
  return (
    <form className="relative w-full max-w-[550px] lg:w-80 xl:w-full">
      <input
        placeholder={t("Tìm sản phẩm…")}
        className="w-full rounded-lg border bg-white px-4 py-2 text-sm text-black placeholder:text-neutral-500"
      />
      <div className="absolute top-0 right-0 mr-3 flex h-full items-center">
        <MagnifyingGlassIcon className="h-4" />
      </div>
    </form>
  );
}

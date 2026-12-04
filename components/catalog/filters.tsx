import clsx from "clsx";
import { hrefWith, selectedValues, toggleFilterHref, type SearchParams } from "lib/catalog/listing-params";
import type { ProductFilter } from "lib/vanishop/catalog";
import Link from "next/link";

/** Bộ lọc dựng từ `meta.filters` (thứ tự và kiểu hiển thị do Admin cấu hình). Link thuần: chạy cả khi chưa có JS. */
export function Filters({ filters, pathname, params }: { filters: ProductFilter[]; pathname: string; params: SearchParams }) {
  if (!filters.length) return null;
  return (
    <div className="grid gap-6">
      {filters.map((filter) => (
        <fieldset key={filter.key}>
          <legend className="mb-2 text-sm font-medium">{filter.label}</legend>
          {filter.display === "range" && filter.range ? (
            <form action={pathname} className="flex items-center gap-2 text-sm">
              {Object.entries(params).map(([key, value]) =>
                ["price_min", "price_max", "page"].includes(key) || typeof value !== "string" ? null : (
                  <input key={key} type="hidden" name={key} value={value} />
                ),
              )}
              <input
                name="price_min"
                type="number"
                min={0}
                placeholder={String(filter.range.min)}
                defaultValue={params.price_min as string | undefined}
                className="w-24 rounded border px-2 py-1"
              />
              <span>–</span>
              <input
                name="price_max"
                type="number"
                min={0}
                placeholder={String(filter.range.max)}
                defaultValue={params.price_max as string | undefined}
                className="w-24 rounded border px-2 py-1"
              />
              <button className="rounded border px-2 py-1">OK</button>
            </form>
          ) : (
            <ul className={clsx(filter.display === "swatch" ? "flex flex-wrap gap-2" : "grid gap-1 text-sm")}>
              {filter.options.map((option) => {
                const active = selectedValues(params, filter.param).includes(option.value);
                const href = toggleFilterHref(pathname, params, filter.param, option.value);
                return (
                  <li key={option.value}>
                    {filter.display === "swatch" ? (
                      <Link
                        href={href}
                        scroll={false}
                        title={`${option.label} (${option.count})`}
                        aria-pressed={active}
                        className={clsx(
                          "block h-7 w-7 rounded-full border",
                          active ? "ring-2 ring-black ring-offset-2" : "border-neutral-300",
                        )}
                        style={{ background: option.swatch ?? undefined }}
                      >
                        <span className="sr-only">{option.label}</span>
                      </Link>
                    ) : (
                      <Link
                        href={href}
                        scroll={false}
                        aria-pressed={active}
                        className={clsx("flex justify-between gap-2 hover:underline", active && "font-semibold")}
                      >
                        <span>{option.label}</span>
                        <span className="text-neutral-400">{option.count}</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </fieldset>
      ))}
      <Link href={hrefWith(pathname, params.q ? { q: params.q } : {}, {})} className="text-sm underline">
        Xoá bộ lọc
      </Link>
    </div>
  );
}

const SORT_LABELS: Record<string, string> = { newest: "Mới nhất", price_asc: "Giá tăng dần", price_desc: "Giá giảm dần" };

export function SortLinks({ pathname, params, sortableByPrice }: { pathname: string; params: SearchParams; sortableByPrice: boolean }) {
  const current = (params.sort as string | undefined) ?? "newest";
  const sorts = sortableByPrice ? ["newest", "price_asc", "price_desc"] : ["newest"];
  return (
    <ul className="flex gap-3 text-sm">
      {sorts.map((sort) => (
        <li key={sort}>
          <Link
            href={hrefWith(pathname, params, { sort: sort === "newest" ? undefined : sort, page: undefined })}
            className={clsx(current === sort ? "font-semibold" : "text-neutral-500 hover:text-black")}
          >
            {SORT_LABELS[sort]}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Pagination({
  pathname,
  params,
  page,
  perPage,
  total,
}: {
  pathname: string;
  params: SearchParams;
  page: number;
  perPage: number;
  total: number;
}) {
  const pages = Math.ceil(total / perPage);
  if (pages <= 1) return null;
  return (
    <nav aria-label="Phân trang" className="mt-10 flex justify-center gap-2 text-sm">
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <Link
          key={n}
          href={hrefWith(pathname, params, { page: n === 1 ? undefined : String(n) })}
          aria-current={n === page ? "page" : undefined}
          className={clsx("rounded border px-3 py-1", n === page ? "border-black bg-black text-white" : "border-neutral-200")}
        >
          {n}
        </Link>
      ))}
    </nav>
  );
}

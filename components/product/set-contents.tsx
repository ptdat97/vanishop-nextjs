import { useT } from "lib/i18n/client";
import type { ProductDetail } from "lib/vanishop/catalog";
import Link from "components/link";

export type SetComponent = ProductDetail["variants"][number]["components"][number];

/** "Set gồm": các món của SKU bán theo set (ADR-059). Chưa chọn đủ cỡ/màu thì ẩn cỡ/màu của món. */
export function SetContents({ items, chosen }: { items: SetComponent[]; chosen: boolean }) {
  const t = useT();
  if (!items.length) return null;
  return (
    <section aria-labelledby="set-title" data-set-contents className="border-t border-neutral-200 pt-5">
      <h2 id="set-title" className="text-sm font-medium">
        {t("Set gồm")}
      </h2>
      <ul className="mt-3 grid gap-3">
        {items.map((item) => (
          <li key={item.variant_id} className="flex items-center gap-3 text-sm">
            {item.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.image_url} alt="" width={48} height={64} loading="lazy" className="h-16 w-12 rounded object-cover" />
            ) : null}
            <span>
              {item.slug ? (
                <Link href={`/san-pham/${item.slug}`} className="underline">
                  {item.name}
                </Link>
              ) : (
                item.name
              )}
              {item.quantity > 1 ? ` × ${item.quantity}` : null}
              {chosen && item.options.length ? (
                <span className="block text-xs text-neutral-500">{item.options.map((option) => option.value).join(" / ")}</span>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

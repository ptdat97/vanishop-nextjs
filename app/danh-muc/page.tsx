import { pageAlternates } from "lib/i18n/metadata";
import { getT } from "lib/i18n/server";
import { ProductGrid } from "components/product/product-card";
import { SUGGESTED } from "lib/catalog/screens";
import { isKnownBlock, type BlockOf } from "lib/vanishop/blocks";
import { getCategories, getHome, listProducts, type Category } from "lib/vanishop/catalog";
import type { Metadata } from "next";
import Link from "components/link";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Danh mục"), ...(await pageAlternates("/danh-muc")) };
}

/**
 * Tất cả danh mục — ghép như Blade (0.5.167, api.md §3 "Màn hình ghép"): cây danh mục, ảnh khối `hero` đầu tiên của
 * trang chủ làm banner, sản phẩm gợi ý.
 */
export default async function CategoriesPage() {
  const t = await getT();
  const [categories, home, suggested] = await Promise.all([getCategories(), getHome(), listProducts({ per_page: SUGGESTED })]);
  const hero = (home.data ?? []).filter(isKnownBlock).find((block): block is BlockOf<"hero"> => block.type === "hero")?.data;
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8">
      {hero?.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={hero.imageUrl}
          srcSet={hero.imageSrcset || undefined}
          sizes="100vw"
          alt=""
          className="max-h-72 w-full rounded-lg object-cover"
        />
      ) : null}
      <div>
        <h1 className="mb-6 text-2xl font-semibold">{t("Danh mục")}</h1>
        <Tree items={categories} />
      </div>
      {suggested.data.length ? (
        <section>
          <h2 className="mb-4 text-xl font-semibold">{t("Có thể bạn thích")}</h2>
          <ProductGrid products={suggested.data} />
        </section>
      ) : null}
    </div>
  );
}

function Tree({ items }: { items: Category[] }) {
  return (
    <ul className="grid gap-2">
      {items.map((category) => (
        <li key={category.id}>
          <Link href={`/danh-muc/${category.slug}`} className="hover:underline">
            {category.name}
          </Link>
          {category.children?.length ? (
            <div className="ml-4 border-l border-neutral-200 pl-3">
              <Tree items={category.children} />
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

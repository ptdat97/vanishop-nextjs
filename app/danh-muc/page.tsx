import { getCategories, type Category } from "lib/vanishop/catalog";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Danh mục" };

export default async function CategoriesPage() {
  const categories = await getCategories();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Danh mục</h1>
      <Tree items={categories} />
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

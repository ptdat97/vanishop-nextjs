import { getBrands } from "lib/vanishop/catalog";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Thương hiệu" };

export default async function BrandsPage() {
  const brands = await getBrands();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Thương hiệu</h1>
      <ul className="grid grid-cols-2 gap-6 md:grid-cols-4">
        {brands.map((brand) => (
          <li key={brand.id}>
            <Link href={`/thuong-hieu/${brand.slug}`} className="flex flex-col items-center gap-2 rounded-lg border p-6 hover:border-black">
              {brand.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={brand.logo_url} alt={brand.name} className="h-12 object-contain" />
              ) : null}
              <span>{brand.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

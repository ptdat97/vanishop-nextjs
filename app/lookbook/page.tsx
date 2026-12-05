import { Pagination } from "components/catalog/filters";
import { pageParam } from "lib/catalog/page-param";
import { getLookbooks } from "lib/vanishop/content";
import { toStorefrontHref } from "lib/vanishop/links";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = { searchParams: Promise<{ page?: string | string[] }> };

export const metadata: Metadata = { title: "Lookbook", alternates: { canonical: "/lookbook" } };

/** Lookbook (plugin `vani.lookbook`): `GET /x/vani-lookbook/lookbooks`. */
export default async function LookbooksPage({ searchParams }: Props) {
  const page = pageParam((await searchParams).page);
  const list = await getLookbooks(page);
  if (!list) notFound();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Lookbook</h1>
      {list.data.length === 0 ? (
        <p className="text-neutral-600">Chưa có lookbook.</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.data.map((lookbook) => (
            <li key={lookbook.slug}>
              <Link href={toStorefrontHref(lookbook.url) ?? `/lookbook/${lookbook.slug}`} className="group grid gap-2">
                {lookbook.cover_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={lookbook.cover_url} alt="" loading="lazy" className="aspect-[3/4] w-full rounded-lg object-cover" />
                ) : null}
                <span className="font-medium group-hover:underline">{lookbook.name}</span>
                <span className="text-sm text-neutral-500">{lookbook.images_count} ảnh</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pagination pathname="/lookbook" params={{}} page={page} perPage={list.meta.per_page} total={list.meta.total} />
    </div>
  );
}

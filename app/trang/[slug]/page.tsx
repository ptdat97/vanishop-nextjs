import { redirectToSlug } from "lib/catalog/lookup";
import { PageLocales } from "components/layout/page-locales";
import { slugAlternates, slugPaths } from "lib/i18n/metadata";
import { getCmsPage } from "lib/vanishop/content";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getCmsPage(slug);
  if (!page) return {};
  return { title: page.meta_title, description: page.meta_description ?? undefined, ...(await slugAlternates("/trang", page)) };
}

/** Trang nội dung (plugin `vani.cms`): giới thiệu, chính sách… `GET /x/vani-cms/pages/{slug}`. */
export default async function CmsPageView({ params }: Props) {
  const { slug } = await params;
  const page = await getCmsPage(slug);
  if (!page) notFound();
  await redirectToSlug(slug, page.slug, (current) => `/trang/${current}`);
  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <PageLocales paths={slugPaths("/trang", page)} />
      <h1 className="text-3xl font-semibold">{page.title}</h1>
      {/* HTML do VaniShop dựng từ markdown (bỏ HTML thô). */}
      <div className="prose mt-8 max-w-none" dangerouslySetInnerHTML={{ __html: page.html }} />
    </article>
  );
}

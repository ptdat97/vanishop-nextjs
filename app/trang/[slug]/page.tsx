import { getCmsPage } from "lib/vanishop/content";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getCmsPage(slug);
  if (!page) return {};
  return { title: page.meta_title, description: page.meta_description ?? undefined, alternates: { canonical: `/trang/${slug}` } };
}

/** Trang nội dung (plugin `vani.cms`): giới thiệu, chính sách… `GET /x/vani-cms/pages/{slug}`. */
export default async function CmsPageView({ params }: Props) {
  const page = await getCmsPage((await params).slug);
  if (!page) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-semibold">{page.title}</h1>
      {/* HTML do VaniShop dựng từ markdown (bỏ HTML thô). */}
      <div className="prose mt-8 max-w-none" dangerouslySetInnerHTML={{ __html: page.html }} />
    </article>
  );
}

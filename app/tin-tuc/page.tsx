import { pageAlternates } from "lib/i18n/metadata";
import { getT } from "lib/i18n/server";
import { PostListView } from "components/content/post-list";
import { pageParam } from "lib/catalog/page-param";
import { getPostCategories, getPosts } from "lib/vanishop/content";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { searchParams: Promise<{ page?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const t = await getT();
  return { title: t("Tin tức"), ...(await pageAlternates("/tin-tuc", pageParam((await searchParams).page))) };
}

/** Blog (plugin `vani.cms`): `GET /x/vani-cms/posts`, `/categories`. Plugin tắt → 404 như Blade. */
export default async function BlogPage({ searchParams }: Props) {
  const t = await getT();
  const page = pageParam((await searchParams).page);
  const [posts, categories] = await Promise.all([getPosts(page), getPostCategories()]);
  if (!posts) notFound();
  return <PostListView title={t("Tin tức")} posts={posts} categories={categories ?? []} pathname="/tin-tuc" page={page} />;
}

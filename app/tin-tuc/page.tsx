import { PostListView } from "components/content/post-list";
import { pageParam } from "lib/catalog/page-param";
import { getPostCategories, getPosts } from "lib/vanishop/content";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { searchParams: Promise<{ page?: string | string[] }> };

export const metadata: Metadata = { title: "Tin tức", alternates: { canonical: "/tin-tuc" } };

/** Blog (plugin `vani.cms`): `GET /x/vani-cms/posts`, `/categories`. Plugin tắt → 404 như Blade. */
export default async function BlogPage({ searchParams }: Props) {
  const page = pageParam((await searchParams).page);
  const [posts, categories] = await Promise.all([getPosts(page), getPostCategories()]);
  if (!posts) notFound();
  return <PostListView title="Tin tức" posts={posts} categories={categories ?? []} pathname="/tin-tuc" page={page} />;
}

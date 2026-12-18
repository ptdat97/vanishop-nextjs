import { PostListView } from "components/content/post-list";
import { ResponsiveImage } from "components/content/responsive-image";
import { ProductGrid } from "components/product/product-card";
import { pageParam } from "lib/catalog/page-param";
import { getPost, getPostCategories, getPosts } from "lib/vanishop/content";
import { toStorefrontHref } from "lib/vanishop/links";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string | string[] }> };

/** `/tin-tuc/{slug}`: danh mục bài viết nếu có slug đó (như Blade), không thì bài viết. */
async function resolve(slug: string) {
  const category = (await getPostCategories())?.find((c) => c.slug === slug);
  return category ? ({ kind: "category", category } as const) : ({ kind: "post", post: await getPost(slug) } as const);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const found = await resolve(slug);
  if (found.kind === "category") {
    return {
      title: found.category.meta_title ?? found.category.name,
      description: found.category.meta_description ?? found.category.description ?? undefined,
      alternates: { canonical: `/tin-tuc/${slug}` },
    };
  }
  if (!found.post) return {};
  return {
    title: found.post.meta_title,
    description: found.post.meta_description ?? undefined,
    alternates: { canonical: `/tin-tuc/${slug}` },
    openGraph: { type: "article", images: found.post.cover_url ? [found.post.cover_url] : undefined },
  };
}

export default async function BlogSlugPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const found = await resolve(slug);
  if (found.kind === "category") {
    const page = pageParam((await searchParams).page);
    const [posts, categories] = await Promise.all([getPosts(page, slug), getPostCategories()]);
    if (!posts) notFound();
    return (
      <PostListView
        title={found.category.name}
        description={found.category.description}
        posts={posts}
        categories={categories ?? []}
        current={slug}
        pathname={`/tin-tuc/${slug}`}
        page={page}
      />
    );
  }
  const post = found.post;
  if (!post) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <p className="text-sm text-neutral-500">
        {post.category ? (
          <>
            <Link href={toStorefrontHref(post.category.url) ?? `/tin-tuc/${post.category.slug}`} className="hover:underline">
              {post.category.name}
            </Link>
            {" · "}
          </>
        ) : null}
        <time dateTime={post.published_at ?? undefined}>{post.published_date}</time>
      </p>
      <h1 className="mt-2 text-3xl font-semibold">{post.title}</h1>
      {post.cover_url ? (
        <ResponsiveImage
          image={post.responsive_image}
          src={post.cover_url}
          srcSet={post.cover_srcset ?? undefined}
          sizes="(min-width: 768px) 768px, 100vw"
          width={post.cover_width ?? undefined}
          height={post.cover_height ?? undefined}
          alt=""
          className="mt-6 w-full rounded-lg object-cover"
        />
      ) : null}
      {/* HTML do VaniShop dựng từ markdown (bỏ HTML thô). */}
      <div className="prose mt-8 max-w-none" dangerouslySetInnerHTML={{ __html: post.html }} />
      {post.products?.length ? (
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-semibold">Sản phẩm trong bài</h2>
          <ProductGrid products={post.products} />
        </section>
      ) : null}
    </article>
  );
}

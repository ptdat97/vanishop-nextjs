import { redirectToSlug } from "lib/catalog/lookup";
import { PageLocales } from "components/layout/page-locales";
import { DEFAULT_LOCALE } from "lib/i18n/paths";
import { slugAlternates, slugPaths } from "lib/i18n/metadata";
import { getT } from "lib/i18n/server";
import { PostListView } from "components/content/post-list";
import { ResponsiveImage } from "components/content/responsive-image";
import { ProductGrid } from "components/product/product-card";
import { pageParam } from "lib/catalog/page-param";
import { getPost, getPostCategories, getPosts } from "lib/vanishop/content";
import { toStorefrontHref } from "lib/vanishop/links";
import type { Metadata } from "next";
import Link from "components/link";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string | string[] }> };

/** `/tin-tuc/{slug}`: danh mục bài viết nếu có slug đó (như Blade; slug gốc cũng mở được), không thì bài viết. */
async function resolve(slug: string) {
  const categories = await getPostCategories();
  const category = categories?.find((c) => c.slug === slug) ?? categories?.find((c) => c.slugs[DEFAULT_LOCALE] === slug);
  return category ? ({ kind: "category", category } as const) : ({ kind: "post", post: await getPost(slug) } as const);
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const found = await resolve(slug);
  if (found.kind === "category") {
    return {
      title: found.category.meta_title ?? found.category.name,
      description: found.category.meta_description ?? found.category.description ?? undefined,
      ...(await slugAlternates("/tin-tuc", found.category, pageParam((await searchParams).page))),
    };
  }
  if (!found.post) return {};
  return {
    title: found.post.meta_title,
    description: found.post.meta_description ?? undefined,
    ...(await slugAlternates("/tin-tuc", found.post)),
    openGraph: { type: "article", images: found.post.cover_url ? [found.post.cover_url] : undefined },
  };
}

export default async function BlogSlugPage({ params, searchParams }: Props) {
  const t = await getT();
  const { slug } = await params;
  const found = await resolve(slug);
  if (found.kind === "category") {
    const query = await searchParams;
    await redirectToSlug(slug, found.category.slug, (current) => `/tin-tuc/${current}`, query);
    const page = pageParam(query.page);
    const [posts, categories] = await Promise.all([getPosts(page, slug), getPostCategories()]);
    if (!posts) notFound();
    return (
      <>
        <PageLocales paths={slugPaths("/tin-tuc", found.category)} />
        <PostListView
          title={found.category.name}
          description={found.category.description}
          posts={posts}
          categories={categories ?? []}
          current={slug}
          pathname={`/tin-tuc/${slug}`}
          page={page}
        />
      </>
    );
  }
  const post = found.post;
  if (!post) notFound();
  await redirectToSlug(slug, post.slug, (current) => `/tin-tuc/${current}`);
  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <PageLocales paths={slugPaths("/tin-tuc", post)} />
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
          <h2 className="mb-4 text-lg font-semibold">{t("Sản phẩm trong bài")}</h2>
          <ProductGrid products={post.products} />
        </section>
      ) : null}
    </article>
  );
}

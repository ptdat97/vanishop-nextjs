import { getT } from "lib/i18n/server";
import { Pagination } from "components/catalog/filters";
import type { PostCategory, PostList } from "lib/vanishop/content";
import { toStorefrontHref } from "lib/vanishop/links";
import Link from "components/link";

/** Danh sách bài viết (trang `/tin-tuc` và danh mục bài viết `/tin-tuc/{danh mục}`), như Blade của plugin `vani.cms`. */
export async function PostListView({
  title,
  description,
  posts,
  categories,
  current,
  pathname,
  page,
}: {
  title: string;
  description?: string | null;
  posts: PostList;
  categories: PostCategory[];
  current?: string;
  pathname: string;
  page: number;
}) {
  const t = await getT();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-semibold">{title}</h1>
      {description ? <p className="mt-2 max-w-2xl text-neutral-600">{description}</p> : null}
      {categories.length ? (
        <nav aria-label={t("Danh mục bài viết")} className="mt-4 flex flex-wrap gap-2 text-sm">
          <Link
            href="/tin-tuc"
            aria-current={current ? undefined : "page"}
            className="rounded-full border px-3 py-1 aria-[current=page]:border-black"
          >
            {t("Tất cả")}
          </Link>
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={toStorefrontHref(category.url) ?? `/tin-tuc/${category.slug}`}
              aria-current={category.slug === current ? "page" : undefined}
              className="rounded-full border px-3 py-1 aria-[current=page]:border-black"
            >
              {category.name}
            </Link>
          ))}
        </nav>
      ) : null}
      {posts.data.length === 0 ? (
        <p className="mt-8 text-neutral-600">{t("Chưa có bài viết.")}</p>
      ) : (
        <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.data.map((post) => (
            <li key={post.slug}>
              <Link href={toStorefrontHref(post.url) ?? `/tin-tuc/${post.slug}`} className="group grid gap-2">
                {post.cover_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.cover_url}
                    srcSet={post.cover_srcset ?? undefined}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    width={post.cover_width ?? undefined}
                    height={post.cover_height ?? undefined}
                    alt=""
                    loading="lazy"
                    className="aspect-[3/2] w-full rounded-lg object-cover"
                  />
                ) : null}
                <span className="text-xs text-neutral-500">
                  {post.category?.name ? `${post.category.name} · ` : ""}
                  {post.published_date}
                </span>
                <span className="font-medium group-hover:underline">{post.title}</span>
                {post.excerpt ? <span className="text-sm text-neutral-600">{post.excerpt}</span> : null}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pagination pathname={pathname} params={{}} page={page} perPage={posts.meta.per_page} total={posts.meta.total} />
    </div>
  );
}

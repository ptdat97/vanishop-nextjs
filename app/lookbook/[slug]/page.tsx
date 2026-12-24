import { slugAlternates } from "lib/i18n/metadata";
import { getT } from "lib/i18n/server";
import { ResponsiveImage } from "components/content/responsive-image";
import { getLookbook } from "lib/vanishop/content";
import { toStorefrontHref } from "lib/vanishop/links";
import type { Metadata } from "next";
import Link from "components/link";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lookbook = await getLookbook(slug);
  if (!lookbook) return {};
  return {
    title: lookbook.meta_title,
    description: lookbook.meta_description ?? undefined,
    ...(await slugAlternates("/lookbook", lookbook)),
    openGraph: { images: lookbook.cover_url ? [lookbook.cover_url] : undefined },
  };
}

/** Một lookbook: ảnh kèm sản phẩm trong ảnh, link sang danh mục (plugin `vani.lookbook`). */
export default async function LookbookPage({ params }: Props) {
  const t = await getT();
  const lookbook = await getLookbook((await params).slug);
  if (!lookbook) notFound();
  const categoryHref = lookbook.category ? toStorefrontHref(lookbook.category.url) : null;
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <p className="text-sm text-neutral-500">
        <Link href="/lookbook" className="hover:underline">
          {t("Lookbook")}
        </Link>
      </p>
      <h1 className="mt-1 text-3xl font-semibold">{lookbook.name}</h1>
      {lookbook.description_html ? (
        <div className="prose mt-4 max-w-none" dangerouslySetInnerHTML={{ __html: lookbook.description_html }} />
      ) : null}
      {/* Ảnh bìa chỉ hiện khi Admin chọn bản mobile riêng, như Blade. */}
      {lookbook.responsive_image?.mobile ? (
        <ResponsiveImage
          image={lookbook.responsive_image}
          src={lookbook.responsive_image.desktop.url}
          sizes="(min-width: 1024px) 1024px, 100vw"
          alt=""
          className="mt-8 w-full rounded-lg object-cover"
        />
      ) : null}
      <ul className="mt-8 grid gap-6 sm:grid-cols-2">
        {lookbook.images.map((image, index) => (
          <li key={image.url} className="grid gap-2">
            <a href={image.full_url} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.url}
                srcSet={image.srcset ?? undefined}
                sizes="(min-width: 640px) 50vw, 100vw"
                width={image.width ?? undefined}
                height={image.height ?? undefined}
                alt={image.alt || t("{name} — ảnh {number}", { name: lookbook.name, number: index + 1 })}
                loading={index < 2 ? "eager" : "lazy"}
                className="w-full rounded-lg object-cover"
              />
            </a>
            {image.products.length ? (
              <ul className="flex flex-wrap gap-2 text-sm">
                {image.products.map((product) => (
                  <li key={product.url}>
                    <Link href={toStorefrontHref(product.url) ?? "#"} className="underline">
                      {product.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
      {lookbook.category && categoryHref ? (
        <p className="mt-10">
          <Link href={categoryHref} className="rounded-full border px-5 py-2 text-sm hover:border-black">
            {t("Xem {name}", { name: lookbook.category.name })}
          </Link>
        </p>
      ) : null}
    </div>
  );
}

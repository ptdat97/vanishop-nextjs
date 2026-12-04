import { MenuLink } from "components/layout/menu-link";
import { ProductGrid } from "components/product/product-card";
import { isKnownBlock, type HomeBlock, type UnknownBlock } from "lib/vanishop/blocks";
import { toStorefrontHref } from "lib/vanishop/links";
import { ProductTabs } from "./product-tabs";

/** Dựng khối trang chủ theo thứ tự Admin sắp (`GET /pages/home`). Loại khối chưa hỗ trợ: bỏ qua (dev: khung báo). */
export function HomeBlocks({ blocks }: { blocks: UnknownBlock[] }) {
  return (
    <div className="grid gap-16 pb-16">
      {blocks.map((block, index) =>
        isKnownBlock(block) ? (
          <Block key={index} block={block as HomeBlock} first={index === 0} />
        ) : process.env.NODE_ENV === "development" ? (
          <p key={index} className="mx-auto max-w-7xl rounded border border-dashed p-4 text-sm text-neutral-500">
            Khối <code>{block.type}</code> chưa hỗ trợ
          </p>
        ) : null,
      )}
    </div>
  );
}

function Section({ title, children }: { title?: string | null; children: React.ReactNode }) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4">
      {title ? <h2 className="mb-6 text-xl font-semibold">{title}</h2> : null}
      {children}
    </section>
  );
}

function Block({ block, first }: { block: HomeBlock; first: boolean }) {
  switch (block.type) {
    case "product_grid":
    case "extras_bestsellers":
      return (
        <Section title={block.data.title}>
          <ProductGrid products={block.data.products} />
        </Section>
      );
    case "extras_product_tabs":
      return (
        <Section title={block.data.title}>
          <ProductTabs tabs={block.data.tabs.map((tab) => ({ label: tab.label, content: <ProductGrid products={tab.products} /> }))} />
        </Section>
      );
    case "extras_slideshow": {
      const slide = block.data.slides[0];
      if (!slide) return null;
      return (
        <section className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slide.image}
            srcSet={slide.srcset ?? undefined}
            sizes="100vw"
            alt={slide.title ?? ""}
            loading={first ? "eager" : "lazy"}
            className="h-[70vh] w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 p-8 text-white md:p-16">
            {slide.title ? <h2 className="text-3xl font-semibold md:text-5xl">{slide.title}</h2> : null}
            {slide.text ? <p className="mt-2 max-w-xl">{slide.text}</p> : null}
            {slide.link && slide.label ? (
              <MenuLink
                href={toStorefrontHref(slide.link)}
                className="mt-4 inline-block rounded-full bg-white px-5 py-2 text-sm text-black"
              >
                {slide.label}
              </MenuLink>
            ) : null}
          </div>
        </section>
      );
    }
    case "extras_features":
      return (
        <Section>
          <ul className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {block.data.items.map((item, index) => (
              <li key={index} className="text-center">
                <p className="font-medium">{item.title}</p>
                {item.text ? <p className="text-sm text-neutral-500">{item.text}</p> : null}
              </li>
            ))}
          </ul>
        </Section>
      );
    case "extras_banner_grid":
      return (
        <Section>
          <ul className="grid gap-4 md:grid-cols-3">
            {block.data.cells.map((cell, index) => (
              <li key={index} className={cell.wide ? "md:col-span-2" : undefined}>
                <MenuLink href={toStorefrontHref(cell.href ?? cell.link)} className="relative block overflow-hidden rounded-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cell.image}
                    srcSet={cell.srcset ?? undefined}
                    sizes="(min-width: 768px) 33vw, 100vw"
                    alt={cell.title ?? ""}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover"
                  />
                  {cell.title ? <span className="absolute bottom-4 left-4 rounded bg-white/90 px-3 py-1 text-sm">{cell.title}</span> : null}
                </MenuLink>
              </li>
            ))}
          </ul>
        </Section>
      );
    case "lookbook_latest":
      // Trang lookbook (plugin vani.lookbook) dựng ở N5; link giữ URL của VaniShop.
      return (
        <Section title={block.data.title}>
          <ul className="grid gap-4 md:grid-cols-2">
            {block.data.lookbooks.map((lookbook) => (
              <li key={lookbook.slug}>
                <MenuLink href={toStorefrontHref(lookbook.url)} className="block">
                  {lookbook.cover_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={lookbook.cover_url}
                      alt={lookbook.name}
                      loading="lazy"
                      className="aspect-video w-full rounded-lg object-cover"
                    />
                  ) : null}
                  <p className="mt-2 font-medium">{lookbook.name}</p>
                </MenuLink>
              </li>
            ))}
          </ul>
        </Section>
      );
    case "cms_latest_posts":
      return (
        <Section title={block.data.title}>
          <ul className="grid gap-6 md:grid-cols-3">
            {block.data.posts.map((post) => (
              <li key={post.slug}>
                <MenuLink href={toStorefrontHref(post.url)} className="block">
                  {post.cover_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={post.cover_url}
                      srcSet={post.cover_srcset ?? undefined}
                      sizes="33vw"
                      alt={post.title}
                      loading="lazy"
                      className="aspect-[3/2] w-full rounded-lg object-cover"
                    />
                  ) : null}
                  <p className="mt-2 font-medium">{post.title}</p>
                  {post.excerpt ? <p className="line-clamp-2 text-sm text-neutral-500">{post.excerpt}</p> : null}
                </MenuLink>
              </li>
            ))}
          </ul>
        </Section>
      );
  }
}

import { T } from "lib/i18n/client";
import type { ProductCard as Card } from "lib/vanishop/catalog";
import Link from "components/link";
import { ColorDots } from "./color-dots";
import { HiddenCardPrice, MemberPricesProvider } from "./member-prices";
import { PriceRange } from "./price";

/** Thẻ sản phẩm (`product-card.v1`). Ảnh dùng srcset của VaniShop (media đã xử lý), không qua tối ưu ảnh của Next. */
export function ProductCard({ product, priority = false }: { product: Card; priority?: boolean }) {
  const hoverImage = product.image_url ? product.hover_image : undefined;
  const sizes = "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw";
  return (
    <Link href={`/san-pham/${product.slug}`} prefetch={false} className="vani-product-card block" data-vani-product={product.slug}>
      <div className="vani-product-card-media relative aspect-[2/3] overflow-hidden bg-neutral-100">
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url ?? undefined}
            srcSet={product.image_srcset ?? undefined}
            sizes={sizes}
            alt={product.name ?? ""}
            loading={priority ? "eager" : "lazy"}
            className="h-full w-full object-cover"
          />
        ) : null}
        {hoverImage ? (
          <picture className="vani-product-card-hover" aria-hidden="true" data-vani-card-hover>
            <source
              media="(hover: hover) and (pointer: fine)"
              srcSet={hoverImage.srcset || hoverImage.url}
              sizes={hoverImage.srcset ? sizes : undefined}
            />
            <img
              src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
              alt=""
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              className="h-full w-full object-cover"
            />
          </picture>
        ) : null}
        {!product.in_stock ? (
          <span className="absolute top-2 left-2 rounded bg-white/90 px-2 py-0.5 text-xs" data-stock-label>
            <T k={product.availability_status === "not_in_market" ? "Chưa bán ở nơi giao đang chọn" : "Hết hàng"} />
          </span>
        ) : null}
      </div>
      <div className="mt-2 grid gap-1">
        {product.brand ? <p className="text-xs tracking-wide text-neutral-500 uppercase">{product.brand.name}</p> : null}
        <h3 className="line-clamp-2 text-sm">{product.name}</h3>
        {product.price_hidden ? <HiddenCardPrice productId={product.id} /> : <PriceRange price={product.price} />}
        {product.colors.length > 1 ? (
          <ColorDots colors={product.colors.slice(0, 6).map(({ code, name, hex }) => ({ code, name, hex }))} />
        ) : null}
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: Card[] }) {
  const hidden = products.filter((product) => product.price_hidden).map((product) => product.id);
  return (
    <MemberPricesProvider productIds={hidden}>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
        {products.map((product, index) => (
          <li key={product.id}>
            <ProductCard product={product} priority={index < 4} />
          </li>
        ))}
      </ul>
    </MemberPricesProvider>
  );
}

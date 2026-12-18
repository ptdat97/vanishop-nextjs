import type { components } from "lib/vanishop/generated/storefront";
import type { ComponentPropsWithoutRef } from "react";

export type ResponsiveSources = components["schemas"]["ResponsiveImage"] | undefined;

type Props = Omit<ComponentPropsWithoutRef<"img">, "srcSet"> & {
  src: string;
  alt: string;
  srcSet?: string | null;
  /** `responsive_image` của API: ảnh mobile riêng do Admin chọn (không chọn thì không có `mobile`). */
  image?: ResponsiveSources;
  /** `sizes` của ảnh mobile (≤ 767px). */
  mobileSizes?: string;
};

/**
 * Ảnh biên tập có bản mobile riêng (`responsive_image`), cùng điểm ngắt 767px với Blade. Không có bản mobile → thẻ `img`
 * như cũ với `src`/`srcSet` đã có.
 */
export function ResponsiveImage({ image, mobileSizes = "100vw", src, srcSet, alt, ...img }: Props) {
  const mobile = image?.mobile;
  if (!image || !mobile) return <img {...img} src={src} srcSet={srcSet || undefined} alt={alt} />;
  return (
    <picture className="contents">
      <source
        media="(max-width: 767px)"
        srcSet={mobile.srcset || mobile.url}
        sizes={mobile.srcset ? mobileSizes : undefined}
        width={mobile.width ?? undefined}
        height={mobile.height ?? undefined}
      />
      <img {...img} src={image.desktop.url} srcSet={image.desktop.srcset || undefined} alt={alt} />
    </picture>
  );
}

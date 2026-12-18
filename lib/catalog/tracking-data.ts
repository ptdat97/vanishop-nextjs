import { extensionOf, type Extensions } from "lib/vanishop/extensions";

type Tracked = "product" | "product_card" | "cart" | "order";

/** Dữ liệu sự kiện đo lường (`vani.tracking-pixels`, G41) trong `extensions` của sản phẩm, thẻ sản phẩm, giỏ, đơn. */
export function trackingOf<R extends Tracked>(
  resource: R,
  item: { extensions?: Record<string, unknown> },
): Extensions[R]["vani.tracking-pixels"] | undefined {
  return extensionOf(item, resource, "vani.tracking-pixels");
}

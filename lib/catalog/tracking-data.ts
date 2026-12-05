/** Dữ liệu sự kiện đo lường (`vani.tracking-pixels`, G41) trong `extensions` của sản phẩm, thẻ sản phẩm, giỏ, đơn. */
export function trackingOf(resource: { extensions?: Record<string, unknown> }): Record<string, unknown> | undefined {
  return resource.extensions?.["vani.tracking-pixels"] as Record<string, unknown> | undefined;
}

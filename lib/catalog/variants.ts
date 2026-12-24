/**
 * Chọn biến thể ở trang sản phẩm (ADR-045: 1–3 trục tuỳ chọn, ảnh theo SKU). Chỉ đọc dữ liệu API — tồn và giá đã
 * do server tính (`variants[].availability`, `variants[].price`), ở đây chỉ ghép lựa chọn với SKU.
 */

export type OptionValue = {
  id: number;
  code: string;
  name?: string | null;
  hex?: string | null;
  image_url?: string | null;
  /** Ảnh nhãn của sản phẩm cho giá trị (Core 0.5.224); null → hiện theo `display_type`. */
  label_image_url?: string | null;
};
export type ProductOption = { code: string; name: string; display_type: "swatch" | "button" | "dropdown"; values: OptionValue[] };
export type Variant = {
  id: number;
  sku: string;
  is_active: boolean;
  is_default?: boolean;
  option_values: { option: string; value_id: number }[];
  media: { primary_image_id?: number | null; image_ids: number[] };
  availability?: "in_stock" | "low_stock" | "out_of_stock" | "not_in_market" | null;
};
export type GalleryItem = { id: number };
export type VariantProduct = { options: ProductOption[]; variants: Variant[]; media: { gallery: GalleryItem[] } };

export type Selection = Record<string, number>;
export type ValueState = "available" | "out_of_stock" | "unavailable";

const sellable = (variant: Variant) => variant.is_active;
/** Mua được theo trạng thái server tính; `not_in_market` = chưa bán ở nơi giao đang chọn (không phải hết hàng). */
export const purchasable = (variant: Variant) => variant.availability !== "out_of_stock" && variant.availability !== "not_in_market";

function valueOf(variant: Variant, option: string): number | undefined {
  return variant.option_values.find((ov) => ov.option === option)?.value_id;
}

function matches(variant: Variant, selection: Selection): boolean {
  return Object.entries(selection).every(([option, valueId]) => valueOf(variant, option) === valueId);
}

function selectionOf(variant: Variant): Selection {
  return Object.fromEntries(variant.option_values.map((ov) => [ov.option, ov.value_id]));
}

/** Lựa chọn ban đầu: SKU trên URL (`?sku=`) → SKU mặc định → SKU còn hàng đầu tiên → SKU đang bán đầu tiên. */
export function initialSelection(product: VariantProduct, sku?: string | null): Selection {
  const active = product.variants.filter(sellable);
  const variant =
    (sku ? active.find((v) => v.sku === sku) : undefined) ?? active.find((v) => v.is_default) ?? active.find(purchasable) ?? active[0];
  return variant ? selectionOf(variant) : {};
}

/** SKU đang bán khớp đủ mọi trục; null khi chưa chọn đủ hoặc tổ hợp không tồn tại. */
export function resolveVariant(product: VariantProduct, selection: Selection): Variant | null {
  if (product.options.some((option) => selection[option.code] === undefined)) return null;
  return product.variants.find((v) => sellable(v) && matches(v, selection)) ?? null;
}

/** Trạng thái một giá trị khi giữ nguyên các trục khác đang chọn. */
export function valueState(product: VariantProduct, selection: Selection, option: string, valueId: number): ValueState {
  const candidate = { ...selection, [option]: valueId };
  const found = product.variants.filter((v) => sellable(v) && matches(v, candidate));
  if (found.length === 0) return "unavailable";
  if (found.some(purchasable)) return "available";
  return found.some((v) => v.availability === "out_of_stock") ? "out_of_stock" : "unavailable";
}

/**
 * Chọn một giá trị. Giữ các trục khác nếu tổ hợp tồn tại; nếu không, chuyển sang SKU gần nhất có giá trị đó
 * (ưu tiên còn hàng) — ví dụ đổi màu mà size đang chọn không có ở màu mới.
 */
export function selectValue(product: VariantProduct, selection: Selection, option: string, valueId: number): Selection {
  const candidate = { ...selection, [option]: valueId };
  if (product.variants.some((v) => sellable(v) && matches(v, candidate))) return candidate;
  const withValue = product.variants.filter((v) => sellable(v) && valueOf(v, option) === valueId);
  const best = withValue.find(purchasable) ?? withValue[0];
  return best ? selectionOf(best) : candidate;
}

/** Ảnh hiện trên nút chọn giá trị (như Blade): ảnh nhãn; ô màu không có mã màu → ảnh SKU; không thì null (màu hoặc chữ). */
export function valueImage(displayType: ProductOption["display_type"], value: OptionValue): string | null {
  return value.label_image_url || (displayType === "swatch" && !value.hex ? value.image_url : null) || null;
}

/** Ảnh của SKU (theo thứ tự SKU khai báo); chưa có SKU hoặc SKU không có ảnh riêng → cả thư viện. */
export function galleryFor<T extends GalleryItem>(gallery: T[], variant: Variant | null): T[] {
  if (!variant || variant.media.image_ids.length === 0) return gallery;
  const byId = new Map(gallery.map((item) => [item.id, item]));
  const images = variant.media.image_ids.map((id) => byId.get(id)).filter((item): item is T => item !== undefined);
  return images.length ? images : gallery;
}

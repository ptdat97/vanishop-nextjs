import {
  galleryFor,
  initialSelection,
  resolveVariant,
  selectValue,
  valueImage,
  valueState,
  type VariantProduct,
} from "lib/catalog/variants";
import { describe, expect, it } from "vitest";

// Màu: Đen(1), Be(2); Size: S(10), M(11). Đen-M hết hàng, Be-S không tồn tại.
const product: VariantProduct = {
  options: [
    {
      code: "color",
      name: "Màu",
      display_type: "swatch",
      values: [
        { id: 1, code: "black" },
        { id: 2, code: "beige" },
      ],
    },
    {
      code: "size",
      name: "Size",
      display_type: "button",
      values: [
        { id: 10, code: "S" },
        { id: 11, code: "M" },
      ],
    },
  ],
  variants: [
    {
      id: 100,
      sku: "BLK-S",
      is_active: true,
      option_values: [
        { option: "color", value_id: 1 },
        { option: "size", value_id: 10 },
      ],
      media: { image_ids: [7, 8] },
      availability: "in_stock",
    },
    {
      id: 101,
      sku: "BLK-M",
      is_active: true,
      option_values: [
        { option: "color", value_id: 1 },
        { option: "size", value_id: 11 },
      ],
      media: { image_ids: [7, 8] },
      availability: "out_of_stock",
    },
    {
      id: 102,
      sku: "BGE-M",
      is_active: true,
      is_default: true,
      option_values: [
        { option: "color", value_id: 2 },
        { option: "size", value_id: 11 },
      ],
      media: { image_ids: [9] },
      availability: "low_stock",
    },
    {
      id: 103,
      sku: "BGE-L-OLD",
      is_active: false,
      option_values: [
        { option: "color", value_id: 2 },
        { option: "size", value_id: 10 },
      ],
      media: { image_ids: [] },
      availability: null,
    },
  ],
  media: { gallery: [{ id: 7 }, { id: 8 }, { id: 9 }] },
};

describe("chọn biến thể", () => {
  it("lựa chọn ban đầu theo ?sku=, rồi SKU mặc định", () => {
    expect(initialSelection(product, "BLK-S")).toEqual({ color: 1, size: 10 });
    expect(initialSelection(product)).toEqual({ color: 2, size: 11 });
    expect(initialSelection(product, "KHONG-CO")).toEqual({ color: 2, size: 11 });
  });

  it("giải SKU khi đủ trục; SKU ngừng bán không được chọn", () => {
    expect(resolveVariant(product, { color: 1, size: 11 })?.sku).toBe("BLK-M");
    expect(resolveVariant(product, { color: 2, size: 10 })).toBeNull();
    expect(resolveVariant(product, { color: 1 })).toBeNull();
  });

  it("trạng thái giá trị theo các trục đang chọn", () => {
    expect(valueState(product, { color: 1, size: 10 }, "size", 11)).toBe("out_of_stock");
    expect(valueState(product, { color: 2, size: 11 }, "size", 10)).toBe("unavailable");
    expect(valueState(product, { color: 1, size: 10 }, "color", 2)).toBe("unavailable");
  });

  it("chưa bán ở nơi giao đang chọn: không coi là mua được, cũng không ghi hết hàng (G49)", () => {
    const variants = product.variants.map((v) => (v.sku === "BLK-M" ? { ...v, availability: "not_in_market" as const } : v));
    expect(valueState({ ...product, variants }, { color: 1, size: 10 }, "size", 11)).toBe("unavailable");
  });

  it("đổi màu mà size không có → chuyển sang SKU có màu đó", () => {
    expect(selectValue(product, { color: 1, size: 10 }, "color", 2)).toEqual({ color: 2, size: 11 });
    expect(selectValue(product, { color: 2, size: 11 }, "color", 1)).toEqual({ color: 1, size: 11 });
  });

  it("ảnh theo SKU, thiếu thì cả thư viện", () => {
    expect(galleryFor(product.media.gallery, product.variants[2]!).map((i) => i.id)).toEqual([9]);
    expect(galleryFor(product.media.gallery, null).map((i) => i.id)).toEqual([7, 8, 9]);
  });
});

describe("valueImage", () => {
  it("ảnh nhãn trên mọi kiểu; ô màu thiếu mã màu dùng ảnh SKU; còn lại theo màu/chữ", () => {
    const value = { id: 1, code: "x", image_url: "sku.webp" };
    expect(valueImage("button", { ...value, label_image_url: "label.webp" })).toBe("label.webp");
    expect(valueImage("swatch", value)).toBe("sku.webp");
    expect(valueImage("swatch", { ...value, hex: "#000" })).toBeNull();
    expect(valueImage("button", value)).toBeNull();
  });
});

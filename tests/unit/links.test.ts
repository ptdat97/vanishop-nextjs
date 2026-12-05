import { isExternalHref, toStorefrontHref } from "lib/vanishop/links";
import { describe, expect, it } from "vitest";

const origin = "https://shop.example.test";

describe("toStorefrontHref", () => {
  it("bỏ origin của storefront (VANI_STOREFRONT_URL = STOREFRONT_URL, G36), giữ path + query + hash", () => {
    expect(toStorefrontHref("https://shop.example.test/danh-muc/nu?sort=newest#top", origin)).toBe("/danh-muc/nu?sort=newest#top");
  });

  it("host VaniShop không phải link nội bộ (không đoán ngược URL Blade)", () => {
    expect(toStorefrontHref("http://vanishop.test/danh-muc/nu", origin)).toBe("http://vanishop.test/danh-muc/nu");
  });

  it("giữ nguyên link ngoài và đường dẫn tương đối", () => {
    expect(toStorefrontHref("https://zalo.me/19006868", origin)).toBe("https://zalo.me/19006868");
    expect(toStorefrontHref("/tra-cuu-don", origin)).toBe("/tra-cuu-don");
  });

  it("trả null với giá trị rỗng hoặc hỏng", () => {
    expect(toStorefrontHref(null, origin)).toBeNull();
    expect(toStorefrontHref("http://", origin)).toBeNull();
  });
});

describe("isExternalHref", () => {
  it("nhận ra scheme", () => {
    expect(isExternalHref("https://a.vn")).toBe(true);
    expect(isExternalHref("tel:19006868")).toBe(true);
    expect(isExternalHref("/gio-hang")).toBe(false);
  });
});

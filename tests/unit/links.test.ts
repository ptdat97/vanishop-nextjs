import { isExternalHref, toStorefrontHref } from "lib/vanishop/links";
import { describe, expect, it } from "vitest";

const origin = "http://vanishop.test";

describe("toStorefrontHref", () => {
  it("bỏ origin của VaniShop, giữ path + query + hash", () => {
    expect(toStorefrontHref("http://vanishop.test/danh-muc/nu?sort=newest#top", origin)).toBe("/danh-muc/nu?sort=newest#top");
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

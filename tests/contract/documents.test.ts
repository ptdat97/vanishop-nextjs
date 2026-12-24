/** Endpoint không trả JSON theo schema: robots, sitemap và return URL của cổng thanh toán (Next gọi hoặc phục vụ thẳng). */
import { STOREFRONT_API_PREFIX, vanishopOrigin } from "lib/vanishop/config";
import { describe, expect, it } from "vitest";

const get = (path: string) => fetch(new URL(STOREFRONT_API_PREFIX + path, vanishopOrigin()), { redirect: "manual" });

describe("robots và sitemap (G5)", () => {
  it("robots là text và trỏ tới sitemap", async () => {
    const response = await get("/robots");
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toMatch(/^text\/plain/);
    expect(await response.text()).toMatch(/^Sitemap: https?:\/\/\S+\/sitemap\.xml$/m);
  });

  it("sitemap là XML có URL; trang không tồn tại → 404", async () => {
    const response = await get("/sitemap?default_locale_only=1");
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toMatch(/^application\/xml/);
    expect(await response.text()).toMatch(/<loc>https?:\/\/[^<]+<\/loc>/);
    expect((await get("/sitemap?default_locale_only=1&page=9999")).status).toBe(404);
  });
});

describe("GET /payments/{gateway}/return (G1)", () => {
  it("cổng lạ hoặc tham số không xác minh được: về storefront, không lộ lỗi", async () => {
    const response = await get("/payments/khong-co/return?x=1");
    expect(response.status).toBe(302);
    expect(new URL(response.headers.get("Location")!).searchParams.get("thanh-toan")).toBe("unknown");
  });
});

/**
 * Query của /products đi qua client sinh từ OpenAPI (G9 đóng ở Core 0.5.151): `opt[...]` dạng deepObject, danh sách
 * nối dấu phẩy, phân trang. Đếm theo facet của chính API nên không phụ thuộc dữ liệu demo cụ thể.
 */
import { storefrontApi, unwrap } from "lib/vanishop/client";
import { describe, expect, it } from "vitest";

const api = storefrontApi();

describe("GET /products với bộ lọc", () => {
  it("lọc theo một giá trị tuỳ chọn trả đúng số lượng facet báo trước", async () => {
    const all = unwrap(await api.GET("/products", { params: { query: { per_page: 1 } } }));
    const option = all.meta.facets?.options?.[0];
    const value = option?.values[0];
    expect(option && value, "dữ liệu demo cần ít nhất một tuỳ chọn lọc được").toBeTruthy();

    const filtered = unwrap(await api.GET("/products", { params: { query: { per_page: 60, opt: { [option!.code]: value!.value } } } }));
    expect(filtered.meta.total).toBe(value!.count);
  });

  it("nhiều thương hiệu nối dấu phẩy (OR) và phân trang", async () => {
    const all = unwrap(await api.GET("/products", { params: { query: { per_page: 1 } } }));
    // GAP-G14: schema chỉ ghi `facets.brands: array` (không có items) — ép kiểu theo response thật.
    const brands = ((all.meta.facets?.brands ?? []) as { slug: string }[]).map((brand) => brand.slug);
    const page = unwrap(await api.GET("/products", { params: { query: { brand: brands.join(","), per_page: 2, page: 1 } } }));
    expect(page.meta).toMatchObject({ page: 1, per_page: 2 });
    expect(page.data.length).toBeLessThanOrEqual(2);
  });
});

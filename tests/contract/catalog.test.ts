/**
 * Catalog qua client có kiểu (strict: response lệch schema là test đỏ). Kiểm thêm tính nhất quán mà N1 dựa vào:
 * biến thể trỏ đúng giá trị tuỳ chọn và ảnh, 404 có mã lỗi, beacon lượt xem nhận multipart.
 */
import { initialSelection, resolveVariant } from "lib/catalog/variants";
import type { ProductDetail } from "lib/vanishop/catalog";
import { storefrontApi, unwrap } from "lib/vanishop/client";
import { VaniApiError } from "lib/vanishop/errors";
import { describe, expect, it } from "vitest";

const api = storefrontApi();

async function getProduct(slug: string): Promise<ProductDetail> {
  return unwrap(await api.GET("/products/{slug}", { params: { path: { slug } } })).data;
}

async function allProducts(): Promise<ProductDetail[]> {
  const list = unwrap(await api.GET("/products", { params: { query: { per_page: 60 } } })).data;
  return Promise.all(list.map(({ slug }) => getProduct(slug)));
}

describe("catalog", () => {
  it("danh mục → chi tiết danh mục và thương hiệu → chi tiết thương hiệu", async () => {
    const categories = unwrap(await api.GET("/categories")).data;
    expect(categories.length).toBeGreaterThan(0);
    const category = unwrap(await api.GET("/categories/{slug}", { params: { path: { slug: categories[0]!.slug } } })).data;
    expect(category.slug).toBe(categories[0]!.slug);

    const brands = unwrap(await api.GET("/brands")).data;
    expect(brands.length).toBeGreaterThan(0);
    const brand = unwrap(await api.GET("/brands/{slug}", { params: { path: { slug: brands[0]!.slug } } })).data;
    expect(brand.slug).toBe(brands[0]!.slug);

    // SEO dựng sẵn (0.5.166): trang chi tiết có `seo`, danh sách không; breadcrumb mở đầu Trang chủ, mục cuối không link.
    for (const seo of [category.seo, brand.seo]) {
      expect(seo?.breadcrumb[0]?.label).toBe("Trang chủ");
      expect(seo?.breadcrumb.at(-1)?.url).toBeNull();
      expect(seo?.json_ld.map((block) => JSON.parse(block)["@type"])).toContain("BreadcrumbList");
    }
    expect(brands[0]).not.toHaveProperty("seo");
  });

  it("chi tiết sản phẩm: biến thể trỏ đúng tuỳ chọn và ảnh, chọn mặc định ra một SKU", async () => {
    const list = unwrap(await api.GET("/products", { params: { query: { per_page: 60 } } })).data;
    for (const card of list) {
      const product = await getProduct(card.slug);
      const valueIds = new Map(product.options.map((o) => [o.code, new Set(o.values.map((v) => v.id))]));
      const mediaIds = new Set(product.media.gallery.map((m) => m.id));
      for (const variant of product.variants) {
        for (const ov of variant.option_values) expect(valueIds.get(ov.option)?.has(ov.value_id), `${variant.sku} ${ov.option}`).toBe(true);
        for (const id of variant.media.image_ids) expect(mediaIds.has(id), `${variant.sku} ảnh ${id}`).toBe(true);
      }
      expect(product.seo.json_ld.map((block) => JSON.parse(block)["@type"])).toEqual(["Product", "BreadcrumbList"]);
      expect(product.seo.breadcrumb.at(-1)).toEqual({ label: product.name, url: null });
      if (product.variants.some((v) => v.is_active)) {
        expect(resolveVariant(product, initialSelection(product)), product.slug).not.toBeNull();
        expect(product.variants.filter((v) => v.is_default)).toHaveLength(1);
      }
    }
  });

  it("G44: `links[]` trả thẻ sản phẩm đúng schema", async () => {
    const linked = (await allProducts()).filter((product) => product.links?.length);
    expect(linked.length, "dữ liệu demo cần sản phẩm có liên kết").toBeGreaterThan(0);
    for (const product of linked) for (const group of product.links!) expect(group.products.length, product.slug).toBeGreaterThan(0);
  });

  it("G45: `attributes[].value_label` là câu để in; đúng/sai thành Có/Không", async () => {
    const specs = (await allProducts()).flatMap((product) => product.attributes ?? []);
    expect(specs.length).toBeGreaterThan(0);
    for (const { code, value, value_label } of specs) {
      if (typeof value === "boolean") expect(value_label, code).toBe(value ? "Có" : "Không");
      if (Array.isArray(value) && value.length) expect(value_label, code).toBe(value.filter(Boolean).join(", "));
      if (typeof value === "string" && value) expect(value_label, code).toBe(value);
    }
  });

  it("GET /collections (Core 2026-12-16): bộ sưu tập đang hiện, mở được từng trang", async () => {
    const collections = unwrap(await api.GET("/collections")).data;
    expect(collections.length).toBeGreaterThan(0);
    const detail = unwrap(await api.GET("/collections/{slug}", { params: { path: { slug: collections[0]!.slug } } })).data;
    expect(detail.name).toBe(collections[0]!.name);
    expect(new URL(detail.seo.breadcrumb[1]!.url!, "http://x").pathname).toBe("/bo-suu-tap");
  });

  it("sản phẩm không tồn tại → 404 có mã lỗi", async () => {
    const error = await Promise.resolve()
      .then(async () => unwrap(await api.GET("/products/{slug}", { params: { path: { slug: "khong-ton-tai-nextjs" } } })))
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(VaniApiError);
    expect((error as VaniApiError).status).toBe(404);
  });

  it("gợi ý tìm kiếm: dưới 2 ký tự → rỗng; có từ khoá → đúng schema", async () => {
    const empty = unwrap(await api.GET("/search/suggestions", { params: { query: { q: "d" } } })).data;
    expect(empty.products).toHaveLength(0);
    const some = unwrap(await api.GET("/search/suggestions", { params: { query: { q: "dam", limit: 3 } } })).data;
    expect(some.products.length).toBeLessThanOrEqual(3);
  });

  it("beacon lượt xem nhận multipart và trả 204", async () => {
    const product = unwrap(await api.GET("/products", { params: { query: { per_page: 1 } } })).data[0]!;
    const { response } = await api.POST("/products/views", {
      body: { product_id: product.id, viewer_id: "0123456789abcdef0123456789abcdef" },
      bodySerializer(body) {
        const data = new FormData();
        for (const [key, value] of Object.entries(body ?? {})) data.set(key, String(value));
        return data;
      },
    });
    expect(response.status).toBe(204);
  });
});

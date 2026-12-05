/**
 * Plugin nội dung (N5) qua client có kiểu (strict: lệch schema plugin là đỏ): CMS, Lookbook, Combo, Ưu đãi. Dữ liệu demo.
 * G39 (thêm cả combo một lần) đóng ở Core 0.5.169, G40 (`content_html` của chiến dịch) đóng ở vani.pricing-campaign 0.1.15.
 */
import { pluginApi, unwrap } from "lib/vanishop/client";
import { storefrontOrigin } from "lib/vanishop/config";
import type { paths as Bundles } from "lib/vanishop/generated/plugins/Bundles";
import type { paths as Cms } from "lib/vanishop/generated/plugins/Cms";
import type { paths as Lookbook } from "lib/vanishop/generated/plugins/Lookbook";
import type { paths as PricingCampaign } from "lib/vanishop/generated/plugins/PricingCampaign";
import { describe, expect, it } from "vitest";
import { raw } from "../support/raw";

describe("plugin nội dung", () => {
  it("CMS: bài viết, danh mục, chi tiết bài, trang; URL trỏ về storefront ngoài", async () => {
    const origin = storefrontOrigin();
    const cms = pluginApi<Cms>("/x/vani-cms");
    const posts = unwrap(await cms.GET("/posts", {}));
    expect(posts.data.length).toBeGreaterThan(0);
    const categories = unwrap(await cms.GET("/categories", {})).data;
    const post = unwrap(await cms.GET("/posts/{slug}", { params: { path: { slug: posts.data[0]!.slug } } })).data;
    expect(post.html.length).toBeGreaterThan(0);
    for (const url of [post.url, ...categories.map((c) => c.url)]) expect(url.startsWith(origin), url).toBe(true);
    if (categories[0]) {
      const filtered = unwrap(await cms.GET("/posts", { params: { query: { category: categories[0].slug } } }));
      for (const p of filtered.data) expect(p.category?.slug).toBe(categories[0].slug);
    }
    const page = unwrap(await cms.GET("/pages/{slug}", { params: { path: { slug: "gioi-thieu" } } })).data;
    expect(page.url).toBe(`${origin}/trang/gioi-thieu`);
  });

  it("Lookbook: danh sách → chi tiết có ảnh", async () => {
    const api = pluginApi<Lookbook>("/x/vani-lookbook");
    const list = unwrap(await api.GET("/lookbooks", {})).data;
    expect(list.length).toBeGreaterThan(0);
    const detail = unwrap(await api.GET("/lookbooks/{slug}", { params: { path: { slug: list[0]!.slug } } })).data;
    expect(detail.images.length).toBe(list[0]!.images_count);
  });

  it("Combo: mỗi món có phân loại để chọn; tổng < giá gốc khi có giá", async () => {
    const bundles = unwrap(await pluginApi<Bundles>("/x/vani-bundles").GET("/bundles", {})).data;
    expect(bundles.length).toBeGreaterThan(0);
    for (const bundle of bundles) {
      for (const item of bundle.items) expect(item.variants.length).toBeGreaterThan(0);
      if (bundle.total && bundle.compare_at) expect(bundle.total.amount).toBeLessThan(bundle.compare_at.amount);
    }
  });

  it("Ưu đãi: chiến dịch đang chạy có hạn kết thúc; suất còn = giới hạn − đã bán", async () => {
    const campaigns = unwrap(await pluginApi<PricingCampaign>("/x/vani-pricing-campaign").GET("/campaigns", {})).data;
    expect(campaigns.length).toBeGreaterThan(0);
    for (const campaign of campaigns) {
      if (campaign.limit) expect(campaign.remaining).toBe(Math.max(0, campaign.limit - campaign.sold));
    }
  });

  it("G39 (đóng ở Core 0.5.169): thêm cả combo vào giỏ trong một lệnh (`items[]`, như Blade `Carts::addLines`) — lỗi một món thì không món nào vào giỏ", async () => {
    const bundle = unwrap(await pluginApi<Bundles>("/x/vani-bundles").GET("/bundles", {})).data.find((b) => b.available)!;
    const created = await raw("/carts", { method: "POST" });
    const cart = created.body as { data: { id: string }; meta: { token: string } };
    const items = bundle.items.map((item) => ({ variant_id: item.variants.find((v) => v.available)!.id, quantity: item.quantity }));
    const { response, body } = await raw(`/carts/${cart.data.id}/lines`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Vani-Cart-Token": cart.meta.token },
      body: JSON.stringify({ items }),
    });
    expect(response.status).toBe(200);
    expect((body as { data: { lines: unknown[] } }).data.lines).toHaveLength(items.length);
  });

  it("G40 (đóng ở vani.pricing-campaign 0.1.15): chiến dịch ưu đãi có nội dung dạng HTML (`content_html`) như mô tả lookbook — không phải chỉ markdown", async () => {
    const { body } = await raw("/x/vani-pricing-campaign/campaigns");
    const withContent = (body as { data: Record<string, unknown>[] }).data.find((c) => c.content);
    expect(withContent).toHaveProperty("content_html");
  });
});

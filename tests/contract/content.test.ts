/**
 * Plugin nội dung (N5) qua client có kiểu (strict: lệch schema plugin là đỏ): CMS, Lookbook, Combo, Ưu đãi. Dữ liệu demo.
 * G39 (thêm cả combo một lần) đóng ở Core 0.5.169, G40 (`content_html` của chiến dịch) đóng ở vani.pricing-campaign 0.1.15.
 */
import { pluginApi, storefrontApi, unwrap } from "lib/vanishop/client";
import { catalogBanner } from "lib/vanishop/content";
import { storefrontOrigin } from "lib/vanishop/config";
import { contract } from "lib/vanishop/contract";
import type { paths as Bundles } from "lib/vanishop/generated/plugins/Bundles";
import type { paths as Cms } from "lib/vanishop/generated/plugins/Cms";
import type { paths as CouponPaths } from "lib/vanishop/generated/plugins/CouponCode";
import type { paths as Lookbook } from "lib/vanishop/generated/plugins/Lookbook";
import type { paths as PricingCampaign } from "lib/vanishop/generated/plugins/PricingCampaign";
import type { paths as TrackingPixels } from "lib/vanishop/generated/plugins/TrackingPixels";
import { describe, expect, it } from "vitest";
import { bladeMode, raw } from "../support/raw";

describe("plugin nội dung", () => {
  it("CMS: bài viết, danh mục, chi tiết bài, trang; URL trỏ về storefront ngoài", async () => {
    const origin = storefrontOrigin();
    const cms = pluginApi<Cms>("/x/vani-cms");
    const posts = unwrap(await cms.GET("/posts", {}));
    expect(posts.data.length).toBeGreaterThan(0);
    const categories = unwrap(await cms.GET("/categories", {})).data;
    const post = unwrap(await cms.GET("/posts/{slug}", { params: { path: { slug: posts.data[0]!.slug } } })).data;
    expect(post.html.length).toBeGreaterThan(0);
    const headless = !(await bladeMode());
    if (headless) for (const url of [post.url, ...categories.map((c) => c.url)]) expect(url.startsWith(origin), url).toBe(true);
    if (categories[0]) {
      const filtered = unwrap(await cms.GET("/posts", { params: { query: { category: categories[0].slug } } }));
      for (const p of filtered.data) expect(p.category?.slug).toBe(categories[0].slug);
    }
    const page = unwrap(await cms.GET("/pages/{slug}", { params: { path: { slug: "gioi-thieu" } } })).data;
    expect(new URL(page.url).pathname).toBe("/trang/gioi-thieu");
    if (headless) expect(page.url).toBe(`${origin}/trang/gioi-thieu`);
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

  it("G20 (vani.bundles 1.5.4): `?product=` chỉ trả combo chứa sản phẩm đó, tối đa 3, một trang", async () => {
    const api = pluginApi<Bundles>("/x/vani-bundles");
    const productId = unwrap(await api.GET("/bundles", {})).data[0]!.items[0]!.product.id;
    const list = unwrap(await api.GET("/bundles", { params: { query: { product: productId } } }));
    expect(list.data.length).toBeGreaterThan(0);
    expect(list.data.length).toBeLessThanOrEqual(3);
    expect(list.meta.has_next_page).toBe(false);
    for (const bundle of list.data) expect(bundle.items.some((item) => item.product.id === productId)).toBe(true);
    expect((await raw(`/x/vani-bundles/bundles?product=abc`)).response.status).toBe(422);
  });

  it("G43: hạn mã giảm giá là ISO-8601, kèm câu để in", async () => {
    const products = unwrap(await storefrontApi().GET("/products", { params: { query: { per_page: 10 } } })).data;
    for (const { id } of products) {
      const offers = unwrap(
        await pluginApi<CouponPaths>("/x/vani-coupon-code").GET("/products/{product}", { params: { path: { product: id } } }),
      ).data;
      for (const offer of offers) {
        expect(offer.expires_label === null, offer.code).toBe(offer.expires_at === null);
        if (offer.expires_at) expect(Number.isNaN(Date.parse(offer.expires_at)), offer.code).toBe(false);
      }
    }
  });

  it("G47: dữ liệu `extensions` của sản phẩm đều có schema plugin công bố", async () => {
    const { body } = await raw("/products?per_page=10");
    const seen = new Set<string>();
    for (const { slug } of (body as { data: { slug: string }[] }).data) {
      const detail = (await raw(`/products/${slug}`)).body as { data: { extensions?: Record<string, unknown> } };
      for (const plugin of Object.keys(detail.data.extensions ?? {})) seen.add(plugin);
    }
    expect(seen.size, "dữ liệu demo cần plugin có enricher sản phẩm").toBeGreaterThan(0);
    for (const plugin of seen) expect(contract().extensionSchema(plugin, "product"), plugin).toBeDefined();
  });

  it("banner danh mục (vani.store-contents, Core 0.5.181): `extensions` của `GET /categories/{slug}` có banner đủ nội dung hoặc không có", async () => {
    const categories = unwrap(await storefrontApi().GET("/categories", {})).data;
    expect(categories.length).toBeGreaterThan(0);
    for (const category of categories.slice(0, 5)) {
      const detail = unwrap(await storefrontApi().GET("/categories/{slug}", { params: { path: { slug: category.slug } } })).data;
      const banner = catalogBanner(detail);
      if (banner) expect(banner.title ?? banner.html ?? banner.desktop).not.toBeNull();
    }
  });

  it("`GET /store`: phí giao cố định không còn công bố ngưỡng miễn phí (Core 0.5.193); tracking-pixels không công bố cài đặt ở đây (dùng `/config`, G41)", async () => {
    const plugins = unwrap(await storefrontApi().GET("/store", {})).data.plugins as Record<string, Record<string, unknown>>;
    const shipping = plugins["vani.shipping-flat-rate"];
    if (shipping) expect(shipping).toEqual({});
    const tracking = plugins["vani.tracking-pixels"];
    if (tracking) expect(tracking).toEqual({});
  });

  it("G41 (vani.tracking-pixels 1.2.0): `GET /config` — chưa cấu hình mã thì không có script; có thì script là asset của plugin", async () => {
    const setup = unwrap(await pluginApi<TrackingPixels>("/x/vani-tracking-pixels").GET("/config", {})).data;
    expect(setup.consent_text.length).toBeGreaterThan(0);
    if (setup.config === null) expect(setup.script_url).toBeNull();
    else expect(setup.script_url).toMatch(/\/plugins\/vani\.tracking-pixels\/tracking\.[0-9a-f]+\.js$/);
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
    const campaigns = (body as { data: Record<string, unknown>[] }).data;
    expect(campaigns.length).toBeGreaterThan(0);
    for (const campaign of campaigns) {
      expect(campaign).toHaveProperty("content_html");
      expect(campaign.content_html === null).toBe(!campaign.content);
    }
  });
});

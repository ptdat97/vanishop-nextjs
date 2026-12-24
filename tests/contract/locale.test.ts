/** Nội dung theo ngôn ngữ (`X-Vani-Locale`, ADR-038) mà trang `/en` dựa vào. Bỏ qua khi cửa hàng không bật `en`. */
import { internalPath, localizeHref } from "lib/i18n/paths";
import { pluginApi, storefrontApi, unwrap } from "lib/vanishop/client";
import type { paths as Cms } from "lib/vanishop/generated/plugins/Cms";
import type { paths as Lookbook } from "lib/vanishop/generated/plugins/Lookbook";
import { toStorefrontHref } from "lib/vanishop/links";
import { beforeAll, describe, expect, it } from "vitest";
import { bladeMode } from "../support/raw";

const vi = storefrontApi();
const en = storefrontApi({ locale: "en" });

describe("trang /en", () => {
  let store: Awaited<ReturnType<typeof load>>;
  const load = async () => unwrap(await vi.GET("/store")).data;
  beforeAll(async () => {
    store = await load();
  });
  const enabled = () => store.locale.supported.some(({ code }) => code === "en");

  it("ngôn ngữ mặc định là tiếng Việt (đường dẫn không tiền tố của Next)", () => {
    expect(store.locale.default).toBe("vi");
  });

  it("X-Vani-Locale: en → ngôn ngữ en, thông báo lỗi tiếng Anh", async (context) => {
    if (!enabled()) return context.skip();
    expect(unwrap(await en.GET("/store")).data.locale.current).toBe("en");
    const { error } = await en.GET("/products/{slug}", { params: { path: { slug: "khong-ton-tai" } } });
    expect((error as { error: { message: string } }).error.message).toMatch(/^[\x20-\x7e]+$/);
  });

  it("mọi link menu ở en mở được ở /en (link nhập tay trong Admin không có tiền tố, Next tự đổi)", async (context) => {
    if (!enabled() || (await bladeMode())) return context.skip();
    const urls: string[] = [];
    const collect = (items: { url: string | null; children?: unknown[] }[]): void =>
      items.forEach((item) => {
        if (item.url) urls.push(item.url);
        collect((item.children ?? []) as typeof items);
      });
    for (const { code } of store.menu_locations) {
      collect(unwrap(await en.GET("/menus/{location}", { params: { path: { location: code } } })).data as Parameters<typeof collect>[0]);
    }
    const internal = urls.map((url) => localizeHref(toStorefrontHref(url)!, "en")).filter((href) => href.startsWith("/"));
    expect(internal.length).toBeGreaterThan(0);
    for (const href of internal) {
      expect(href).toMatch(/^\/en(\/|\?|$)/);
      expect(internalPath(href.replace(/[?#].*$/, "")), href).not.toBeNull();
    }
  });

  it("sản phẩm, danh mục, bộ sưu tập có slug từng ngôn ngữ; slug gốc mở được ở en", async (context) => {
    if (!enabled()) return context.skip();
    const [card] = unwrap(await vi.GET("/products", { params: { query: { per_page: 1 } } })).data;
    const product = unwrap(await en.GET("/products/{slug}", { params: { path: { slug: card!.slug } } })).data;
    expect(product.slugs).toMatchObject({ vi: card!.slug, en: product.slug });
    expect(product.locales).toContain("vi");
    const [first] = unwrap(await vi.GET("/categories")).data;
    const category = unwrap(await en.GET("/categories/{slug}", { params: { path: { slug: first!.slug } } })).data;
    expect(category.slugs).toMatchObject({ vi: first!.slug, en: category.slug });
    const [shown] = unwrap(await vi.GET("/collections")).data;
    if (shown) {
      const collection = unwrap(await en.GET("/collections/{slug}", { params: { path: { slug: shown.slug } } })).data;
      expect(collection.slugs).toMatchObject({ vi: shown.slug, en: collection.slug });
    }
  });

  it("bài viết, chuyên mục, trang nội dung, lookbook có slug từng ngôn ngữ; slug gốc mở được ở en (G53)", async (context) => {
    if (!enabled()) return context.skip();
    const cms = (locale: "vi" | "en") => pluginApi<Cms>("/x/vani-cms", { locale });
    const lookbook = (locale: "vi" | "en") => pluginApi<Lookbook>("/x/vani-lookbook", { locale });
    const same = (base: { slug: string }, item: { slug: string; slugs: Record<string, string>; locales: string[] }) => {
      expect(item.slugs).toMatchObject({ vi: base.slug, en: item.slug });
      expect(item.locales).toContain("vi");
    };
    const [post] = unwrap(await cms("vi").GET("/posts")).data;
    same(post!, unwrap(await cms("en").GET("/posts/{slug}", { params: { path: { slug: post!.slug } } })).data);
    const page = { slug: "gioi-thieu" };
    same(page, unwrap(await cms("en").GET("/pages/{slug}", { params: { path: page } })).data);
    const [book] = unwrap(await lookbook("vi").GET("/lookbooks")).data;
    same(book!, unwrap(await lookbook("en").GET("/lookbooks/{slug}", { params: { path: { slug: book!.slug } } })).data);
    const base = unwrap(await cms("vi").GET("/categories")).data;
    const translated = unwrap(await cms("en").GET("/categories")).data;
    expect(base.length).toBeGreaterThan(0);
    base.forEach((category, index) => same(category, translated[index]!));
  });
});

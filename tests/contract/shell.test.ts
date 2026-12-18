/**
 * N0 — vỏ cửa hàng: /store, /menus/{location}, /pages/home, định dạng lỗi.
 * Ca `it.fails("GAP-G#…")` mô tả hành vi đúng theo tài liệu mà API chưa đạt: khi VaniShop sửa, ca đó đỏ → đóng gap.
 */
import { BLOCK_TYPES } from "lib/vanishop/blocks";
import { storefrontApi, unwrap } from "lib/vanishop/client";
import { contract } from "lib/vanishop/contract";
import { storefrontOrigin } from "lib/vanishop/config";
import { THEME_SETTING_KEYS } from "lib/vanishop/store";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { describe, expect, it } from "vitest";
import { bladeMode, raw } from "../support/raw";

const api = storefrontApi();

describe("GET /store", () => {
  it("khớp schema và khai báo vị trí menu", async () => {
    const { data, response } = await api.GET("/store");
    expect(unwrap({ data, response }).data.menu_locations.length).toBeGreaterThan(0);
    expect(response.headers.get("X-Correlation-Id")).toMatch(/^[0-9A-Z]{26}$/);
  });

  it("khoá JSON theo snake_case (G13, đóng ở Core 0.5.153)", async () => {
    const { data } = unwrap(await api.GET("/store"));
    expect(Object.keys(data.currency)).toEqual(expect.arrayContaining(["thousands_separator", "decimal_separator", "compact_units"]));
  });
});

describe("GET /store/theme-settings/schema (G10, đóng ở Core 0.5.171)", () => {
  it("`theme.settings` khớp schema của theme đang bật; mọi khoá Next đọc đều có trong schema", async () => {
    const api = storefrontApi();
    const { schema } = unwrap(await api.GET("/store/theme-settings/schema", {})).data;
    const settings = unwrap(await api.GET("/store", {})).data.theme.settings;
    const ajv = new Ajv2020({ allErrors: true, strict: true });
    addFormats(ajv);
    const validate = ajv.compile(schema);
    expect(validate(settings), JSON.stringify(validate.errors)).toBe(true);
    const sections = schema.properties as Record<string, { properties: Record<string, unknown> }>;
    for (const [section, keys] of Object.entries(THEME_SETTING_KEYS)) {
      for (const key of keys) expect(sections[section]?.properties, `${section}.${key}`).toHaveProperty(key);
    }
  });
});

describe("GET /store → plugins (G19, đóng ở Core 0.5.156)", () => {
  it("plugin storefront đang bật có mặt kèm cài đặt công khai; plugin chỉ có Admin thì không", async () => {
    const { plugins } = unwrap(await api.GET("/store")).data;
    expect(plugins["vani.recently-viewed"]).toMatchObject({
      recent_on_cart: expect.any(Boolean),
      recent_on_cart_limit: expect.any(Number),
    });
    expect(plugins).toHaveProperty("vani.wishlist");
    expect(plugins).not.toHaveProperty("vani.cost-price");
  });
});

describe("GET /menus/{location}", () => {
  it("mọi vị trí theme khai báo đều trả menu khớp schema", async () => {
    const store = unwrap(await api.GET("/store")).data;
    for (const { code } of store.menu_locations) {
      const menu = unwrap(await api.GET("/menus/{location}", { params: { path: { location: code } } }));
      expect(Array.isArray(menu.data)).toBe(true);
    }
  });

  it("vị trí lạ → 404 theo định dạng lỗi chung", async () => {
    const { response, body } = await raw("/menus/khong-ton-tai");
    expect(response.status).toBe(404);
    expect(body).toMatchObject({ error: { code: "http.404" } });
  });

  it("G11: lỗi 404 của framework dùng câu chung theo locale, không lộ câu tiếng Anh (api.md §2)", async () => {
    const { body } = await raw("/menus/khong-ton-tai");
    expect((body as { error: { message: string } }).error.message).not.toMatch(/could not be found/i);
  });

  it("G8, G36 (đóng ở Core 0.5.164): link nội bộ theo origin của storefront (VANI_STOREFRONT_URL = STOREFRONT_URL)", async ({ skip }) => {
    skip(await bladeMode(), "VaniShop đang tắt headless");
    const menu = unwrap(await api.GET("/menus/{location}", { params: { path: { location: "header" } } }));
    const urls = menu.data.map((item) => item.url).filter((url): url is string => typeof url === "string" && url !== "");
    // Link tới route storefront: tuyệt đối trên origin của Next; link Admin nhập tay dạng đường dẫn giữ nguyên.
    expect(urls.filter((url) => url.startsWith(`${storefrontOrigin()}/`)).length).toBeGreaterThan(0);
    for (const url of urls) expect(url.startsWith(process.env.VANISHOP_URL!)).toBe(false);
  });
});

describe("GET /pages/home", () => {
  it("trả danh sách khối khớp schema (khối plugin kiểm theo schema plugin công bố — G15)", async () => {
    const home = unwrap(await api.GET("/pages/home"));
    expect(home.data === null || Array.isArray(home.data)).toBe(true);
  });

  it("mọi loại khối Next dựng có schema do Core hoặc plugin công bố (G15, đóng ở Core 0.5.172)", () => {
    for (const type of BLOCK_TYPES) expect(contract().blockSchema(type), type).toBeDefined();
  });
});

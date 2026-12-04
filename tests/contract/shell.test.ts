/**
 * N0 — vỏ cửa hàng: /store, /menus/{location}, /pages/home, định dạng lỗi.
 * Ca `it.fails("GAP-G#…")` mô tả hành vi đúng theo tài liệu mà API chưa đạt: khi VaniShop sửa, ca đó đỏ → đóng gap.
 */
import { storefrontApi } from "lib/vanishop/client";
import { describe, expect, it } from "vitest";
import { raw } from "../support/raw";

const api = storefrontApi();

describe("GET /store", () => {
  it("khớp schema và khai báo vị trí menu", async () => {
    const { data, response } = await api.get("/store");
    expect(data.data.menu_locations.length).toBeGreaterThan(0);
    expect(response.headers.get("X-Correlation-Id")).toMatch(/^[0-9A-Z]{26}$/);
  });

  it.fails("GAP-G13: khoá JSON theo snake_case (api.md §2) — currency đang dùng camelCase", async () => {
    const { data } = await api.get("/store");
    expect(Object.keys(data.data.currency)).toEqual(expect.arrayContaining(["thousands_separator", "decimal_separator", "compact_units"]));
  });
});

describe("GET /menus/{location}", () => {
  it("mọi vị trí theme khai báo đều trả menu khớp schema", async () => {
    const { data: store } = await api.get("/store");
    for (const { code } of store.data.menu_locations) {
      const { data } = await api.get("/menus/{location}", { path: { location: code } });
      expect(Array.isArray(data.data)).toBe(true);
    }
  });

  it("vị trí lạ → 404 theo định dạng lỗi chung", async () => {
    const { response, body } = await raw("/menus/khong-ton-tai");
    expect(response.status).toBe(404);
    expect(body).toMatchObject({ error: { code: "http.404" } });
  });

  it.fails("GAP-G11: lỗi 404 của framework dùng câu chung theo locale, không lộ câu tiếng Anh (api.md §2)", async () => {
    const { body } = await raw("/menus/khong-ton-tai");
    expect((body as { error: { message: string } }).error.message).not.toMatch(/could not be found/i);
  });

  it.fails("GAP-G8: link nội bộ trả dạng đường dẫn (client headless không phải bỏ host VaniShop)", async () => {
    const { data } = await api.get("/menus/{location}", { path: { location: "header" } });
    const urls = data.data.map((item) => item.url).filter((url): url is string => typeof url === "string");
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) expect(url.startsWith(process.env.VANISHOP_URL!)).toBe(false);
  });
});

describe("GET /pages/home", () => {
  it("trả danh sách khối khớp schema", async () => {
    const { data } = await api.get("/pages/home");
    expect(data.data === null || Array.isArray(data.data)).toBe(true);
  });
});

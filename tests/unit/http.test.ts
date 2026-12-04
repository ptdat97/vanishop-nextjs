import { buildQuery, fillPath } from "lib/vanishop/http";
import { describe, expect, it } from "vitest";

describe("fillPath", () => {
  it("thay tham số và mã hoá", () => {
    expect(fillPath("/carts/{cart}/lines/{line}", { cart: "01J", line: 5 })).toBe("/carts/01J/lines/5");
    expect(fillPath("/products/{slug}", { slug: "áo sơ mi" })).toBe("/products/%C3%A1o%20s%C6%A1%20mi");
  });

  it("thiếu tham số là lỗi", () => {
    expect(() => fillPath("/menus/{location}")).toThrow(/location/);
  });
});

describe("buildQuery", () => {
  it("nối danh sách bằng dấu phẩy và nhóm lồng một cấp (api.md §3)", () => {
    expect(buildQuery({ brand: ["urbanx", "lumiere"], opt: { color: ["white", "black"], size: "M" }, sort: "price_asc" })).toBe(
      "?brand=urbanx%2Clumiere&opt[color]=white%2Cblack&opt[size]=M&sort=price_asc",
    );
  });

  it("bỏ giá trị rỗng", () => {
    expect(buildQuery({ q: "", page: undefined, brand: [], price_min: null })).toBe("");
  });
});

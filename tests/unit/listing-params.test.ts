import { filterKey, hrefWith, selectedValues, toListingQuery, toggleFilterHref } from "lib/catalog/listing-params";
import { describe, expect, it } from "vitest";

describe("toListingQuery", () => {
  it("đọc khoá query giống Blade/API", () => {
    expect(
      toListingQuery({
        q: "đầm",
        brand: "a,b",
        "opt[color]": "white,black",
        "attr[material]": "silk",
        price_min: "100000",
        sort: "price_asc",
        page: "2",
      }),
    ).toEqual({
      per_page: 24,
      q: "đầm",
      brand: "a,b",
      opt: { color: "white,black" },
      attr: { material: "silk" },
      price_min: 100000,
      sort: "price_asc",
      page: 2,
    });
  });

  it("bỏ giá trị lạ", () => {
    expect(toListingQuery({ sort: "drop table", page: "-1", price_max: "abc", "opt[]": "x" })).toEqual({ per_page: 24 });
  });
});

describe("bộ lọc", () => {
  it("param của API → khoá query", () => {
    expect(filterKey("brand")).toBe("brand");
    expect(filterKey("opt.color")).toBe("opt[color]");
  });

  it("bật/tắt giá trị, giữ tham số khác, về trang 1", () => {
    const params = { "opt[color]": "white", sort: "newest", page: "3" };
    expect(selectedValues(params, "opt.color")).toEqual(["white"]);
    expect(toggleFilterHref("/danh-muc/dam", params, "opt.color", "black")).toBe("/danh-muc/dam?sort=newest&opt[color]=white,black");
    expect(toggleFilterHref("/danh-muc/dam", params, "opt.color", "white")).toBe("/danh-muc/dam?sort=newest");
  });

  it("hrefWith ghi đè và bỏ khoá", () => {
    expect(hrefWith("/tim-kiem", { q: "áo", page: "2" }, { page: "3" })).toBe("/tim-kiem?q=%C3%A1o&page=3");
    expect(hrefWith("/tim-kiem", { page: "2" }, { page: undefined })).toBe("/tim-kiem");
  });
});

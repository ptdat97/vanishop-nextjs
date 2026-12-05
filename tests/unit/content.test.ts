import { pageParam } from "lib/catalog/page-param";
import { parseWishlist, toggleWishlist, WISHLIST_MAX } from "lib/catalog/wishlist-local";
import { describe, expect, it } from "vitest";

describe("yêu thích vãng lai (localStorage)", () => {
  it("thêm lên đầu, bỏ trùng, bỏ ra; giới hạn như plugin", () => {
    expect(toggleWishlist([3, 2], 2, true)).toEqual([2, 3]);
    expect(toggleWishlist([3, 2], 3, false)).toEqual([2]);
    const full = Array.from({ length: WISHLIST_MAX }, (_, i) => i + 1);
    expect(toggleWishlist(full, 999, true)).toHaveLength(WISHLIST_MAX);
  });

  it("dữ liệu hỏng → rỗng; id không hợp lệ bị bỏ", () => {
    expect(parseWishlist("{")).toEqual([]);
    expect(parseWishlist('[1,"2",0,-3,1.5,2]')).toEqual([1, 2]);
    expect(parseWishlist(null)).toEqual([]);
  });
});

describe("?page=", () => {
  it("số nguyên ≥ 1, sai → 1", () => {
    expect(pageParam("3")).toBe(3);
    expect(pageParam(["2", "5"])).toBe(2);
    for (const bad of [undefined, "0", "-1", "abc", "1.5"]) expect(pageParam(bad)).toBe(1);
  });
});

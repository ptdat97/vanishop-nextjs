import { parseRecent, pushRecent } from "lib/catalog/recently-viewed";
import { describe, expect, it } from "vitest";

describe("đã xem gần đây", () => {
  it("đưa lên đầu, bỏ trùng, giới hạn", () => {
    expect(pushRecent([3, 2, 1], 2)).toEqual([2, 3, 1]);
    expect(pushRecent([1, 2, 3], 4, 3)).toEqual([4, 1, 2]);
  });

  it("dữ liệu hỏng trong localStorage → rỗng", () => {
    expect(parseRecent("không phải json")).toEqual([]);
    expect(parseRecent('[1,"a",-2,3]')).toEqual([1, 3]);
    expect(parseRecent(null)).toEqual([]);
  });
});

import { storeDate, storeDateTime } from "lib/catalog/date";
import { describe, expect, it } from "vitest";

describe("ngày giờ cửa hàng", () => {
  it("in theo giờ cửa hàng, không theo múi giờ của máy chạy", () => {
    expect(storeDateTime("2026-12-24T01:30:00+07:00")).toBe("24/12/2026 01:30");
    expect(storeDate("2026-12-24T01:30:00+07:00")).toBe("24/12/2026");
  });
});

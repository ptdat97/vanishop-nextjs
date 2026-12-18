import { isSessionToken } from "lib/vanishop/session";
import { describe, expect, it } from "vitest";

describe("isSessionToken", () => {
  it("nhận token Sanctum `<id>|<chuỗi>` và token dạng cũ", () => {
    expect(isSessionToken("12|" + "aB3".repeat(16))).toBe(true);
    expect(isSessionToken("a".repeat(64))).toBe(true);
  });

  it("từ chối giá trị không đặt được vào header Authorization", () => {
    for (const value of [undefined, "", "a b", "a\r\nX-Evil: 1", "khoá", "a".repeat(513)]) expect(isSessionToken(value)).toBe(false);
  });
});

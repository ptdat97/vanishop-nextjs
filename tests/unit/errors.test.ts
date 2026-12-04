import { VaniApiError } from "lib/vanishop/errors";
import { describe, expect, it } from "vitest";

describe("VaniApiError.fromResponse", () => {
  it("đọc định dạng lỗi chung", () => {
    const error = VaniApiError.fromResponse(409, {
      error: { code: "cart.insufficient_stock", message: "Chỉ còn 1.", details: [{ field: "lines.0.quantity" }], correlation_id: "01J" },
    });
    expect(error.status).toBe(409);
    expect(error.is("cart.insufficient_stock")).toBe(true);
    expect(error.correlationId).toBe("01J");
  });

  it("thân lỗi lạ vẫn giữ mã HTTP", () => {
    const error = VaniApiError.fromResponse(502, "<html>Bad Gateway</html>", "01K");
    expect(error.code).toBe("http.502");
    expect(error.correlationId).toBe("01K");
  });
});

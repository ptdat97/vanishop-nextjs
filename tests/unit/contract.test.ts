import { Contract } from "lib/vanishop/contract";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const contract = new Contract(join(import.meta.dirname, "../../api"));

describe("Contract", () => {
  it("khớp đường dẫn cố định trước đường dẫn có tham số", () => {
    expect(contract.match("GET", "/api/storefront/v1/orders/track")?.template).toBe("/api/storefront/v1/orders/track");
    expect(contract.match("GET", "/api/storefront/v1/orders/01JABCDEFGHJKMNPQRSTVWXYZ0")?.template).toBe(
      "/api/storefront/v1/orders/{order}",
    );
  });

  it("nhận route của plugin theo servers[0].url", () => {
    expect(contract.match("GET", "/api/storefront/v1/x/vani-cms/posts")?.template).toBe("/api/storefront/v1/x/vani-cms/posts");
  });

  it("báo response lệch schema", () => {
    const result = contract.validate("GET", "/api/storefront/v1/menus/header", 200, { data: [{ label: 1 }] });
    expect(result.status).toBe("invalid");
  });

  it("chấp nhận lỗi đúng định dạng chung", () => {
    const result = contract.validate("GET", "/api/storefront/v1/menus/x", 404, {
      error: { code: "http.404", message: "Không tìm thấy.", correlation_id: "01J" },
    });
    expect(result).toEqual({ status: "valid", operation: "GET /api/storefront/v1/menus/{location}" });
  });

  it("báo mã trạng thái không khai báo", () => {
    expect(contract.validate("GET", "/api/storefront/v1/store", 418, {}).status).toBe("invalid");
  });
});

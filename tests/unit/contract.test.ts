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

  it("kiểm dữ liệu khối trang chủ theo schema của loại khối, cả khối plugin (G15)", () => {
    const home = (block: unknown) =>
      contract.validate("GET", "/api/storefront/v1/pages/home", 200, { data: [block], meta: { configured: true } });
    // Khối hero thuộc plugin vani.storefront-extras (Core không còn khối hero riêng).
    expect(contract.blockSchema("hero")).toMatch(/StorefrontExtras\/schemas\/blocks\/hero\.json$/);
    expect(contract.blockSchema("extras_markdown")).toMatch(/StorefrontExtras\/schemas\/blocks\/extras_markdown\.json$/);
    expect(home({ type: "extras_markdown", data: { title: "", html: "<p>a</p>" } }).status).toBe("valid");
    expect(home({ type: "extras_markdown", data: { title: "" } }).status).toBe("invalid");
    expect(home({ type: "hero", data: { title: "Thiếu trường" } }).status).toBe("invalid");
    expect(home({ type: "vani_khoi_moi", data: { anything: 1 } }).status).toBe("valid");
    expect(home({ type: "extras_markdown", data: { title: "", html: "", extra: 1 } })).toMatchObject({
      status: "valid",
      undocumented: ["$.data[0](extras_markdown).data.extra"],
    });
  });

  it("báo mã trạng thái không khai báo", () => {
    expect(contract.validate("GET", "/api/storefront/v1/store", 418, {}).status).toBe("invalid");
  });
});

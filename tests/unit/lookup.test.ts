import { withQuery } from "lib/catalog/lookup";
import { lookup } from "lib/vanishop/catalog";
import { VaniApiError } from "lib/vanishop/errors";
import { describe, expect, it } from "vitest";

const failWith = (error: unknown) => () => Promise.reject(error);

describe("lookup trang catalog (G16, Core 0.5.155)", () => {
  it("tìm thấy", async () => {
    expect(await lookup(() => Promise.resolve({ slug: "a" }))).toEqual({ kind: "found", data: { slug: "a" } });
  });

  it("slug cũ → moved với slug hiện tại", async () => {
    const error = new VaniApiError(404, "storefront.slug_moved", "moved", { slug: "dam-moi" });
    expect(await lookup(failWith(error))).toEqual({ kind: "moved", slug: "dam-moi" });
  });

  it("ngừng bán → discontinued kèm danh mục", async () => {
    const error = new VaniApiError(410, "storefront.product_discontinued", "gone", { name: "Đầm", category_slug: "dam" });
    expect(await lookup(failWith(error))).toEqual({ kind: "discontinued", name: "Đầm", categorySlug: "dam" });
  });

  it("http.404 → null; lỗi khác ném tiếp", async () => {
    expect(await lookup(failWith(new VaniApiError(404, "http.404", "x")))).toBeNull();
    await expect(lookup(failWith(new VaniApiError(500, "server.error", "x")))).rejects.toBeInstanceOf(VaniApiError);
  });

  it("chuyển hướng giữ query", () => {
    expect(withQuery("/san-pham/a", { sku: "S-1", opt: ["x", "y"], empty: undefined })).toBe("/san-pham/a?sku=S-1&opt=x&opt=y");
    expect(withQuery("/danh-muc/a", {})).toBe("/danh-muc/a");
  });
});

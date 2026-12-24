/** Plugin `vani.back-in-stock` (Core 2026-12-24). Đăng ký thật chỉ chạy khi `VANISHOP_CONTRACT_WRITE=1`. */
import { pluginApi, storefrontApi, unwrap } from "lib/vanishop/client";
import { VaniApiError } from "lib/vanishop/errors";
import type { paths } from "lib/vanishop/generated/plugins/BackInStock";
import { describe, expect, it } from "vitest";

const store = unwrap(await storefrontApi().GET("/store")).data;
const settings = store.plugins["vani.back-in-stock"] as { enabled_channels?: string } | undefined;
const guest = pluginApi<paths>("/x/vani-back-in-stock");

async function status(promise: Promise<unknown>): Promise<string> {
  const error = await promise.then(() => null).catch((e: unknown) => e);
  return error instanceof VaniApiError ? `${error.status} ${error.code}` : "ok";
}

async function variant(availability: "in_stock" | "out_of_stock"): Promise<number> {
  const list = unwrap(await storefrontApi().GET("/products", { params: { query: { per_page: 48 } } })).data;
  for (const card of list) {
    const product = unwrap(await storefrontApi().GET("/products/{slug}", { params: { path: { slug: card.slug } } })).data;
    const found = product.variants.find((v) => v.is_active && v.availability === availability);
    if (found) return found.id;
  }
  throw new Error(`dữ liệu demo cần một SKU ${availability}`);
}

describe.skipIf(!settings)("báo khi có hàng lại", () => {
  it("công khai ô liên hệ và mục tài khoản; chưa đăng nhập → 401; token huỷ sai → 404", async () => {
    expect(["email", "phone", "email_phone"]).toContain(settings!.enabled_channels);
    expect(store.account_pages.map((page) => `${page.plugin}:${page.key}`)).toContain("vani.back-in-stock:back-in-stock");
    expect(await status(guest.GET("/subscriptions").then(unwrap))).toBe("401 customer.unauthenticated");
    expect(await status(guest.POST("/unsubscribe", { body: { token: "sai" } }).then(unwrap))).toBe("404 not_found");
  });

  it("SKU còn hàng và liên hệ trống đều bị từ chối", async () => {
    const inStock = await variant("in_stock");
    expect(await status(guest.POST("/subscriptions", { body: { variant_id: inStock, email: "cho-hang@example.test" } }).then(unwrap))).toBe(
      "422 already_in_stock",
    );
    expect(await status(guest.POST("/subscriptions", { body: { variant_id: inStock } }).then(unwrap))).toBe("422 validation.failed");
  });

  it.runIf(process.env.VANISHOP_CONTRACT_WRITE === "1")("đăng ký SKU hết hàng; đăng ký lại không tạo dòng thứ hai", async () => {
    const body = { variant_id: await variant("out_of_stock"), email: `cho-${Date.now()}@example.test` };
    const first = unwrap(await guest.POST("/subscriptions", { body })).data;
    expect(first).toMatchObject({ variant_id: body.variant_id, status: "waiting", notified_at: null });
    expect(unwrap(await guest.POST("/subscriptions", { body })).data.id).toBe(first.id);
  });
});

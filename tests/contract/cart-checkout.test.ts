/**
 * Giỏ + checkout qua client có kiểu (strict). Đặt hàng tạo đơn thật và trừ tồn trong VaniShop → chỉ chạy khi
 * `VANISHOP_CONTRACT_WRITE=1`.
 */
import { pluginApi, storefrontApi, unwrap } from "lib/vanishop/client";
import type { paths as CouponPaths } from "lib/vanishop/generated/plugins/CouponCode";
import { VaniApiError } from "lib/vanishop/errors";
import { extensionOf } from "lib/vanishop/extensions";
import { describe, expect, it } from "vitest";

const guest = storefrontApi();

async function buyableVariant(): Promise<number> {
  const list = unwrap(await guest.GET("/products", { params: { query: { per_page: 30 } } })).data;
  for (const card of list.filter((p) => p.in_stock && !p.price_hidden)) {
    const product = unwrap(await guest.GET("/products/{slug}", { params: { path: { slug: card.slug } } })).data;
    const variant = product.variants.find((v) => v.is_active && v.availability === "in_stock" && v.price);
    if (variant && product.purchase.is_purchasable) return variant.id;
  }
  throw new Error("dữ liệu demo cần ít nhất một SKU còn hàng");
}

async function newCart() {
  const created = unwrap(await guest.POST("/carts", {}));
  const api = storefrontApi({ cartToken: created.meta.token });
  return { id: created.data.id, api, token: created.meta.token };
}

async function expectError(promise: Promise<unknown>, status: number, code: string) {
  const error = await promise.then(() => null).catch((e: unknown) => e);
  expect(error).toBeInstanceOf(VaniApiError);
  expect({ status: (error as VaniApiError).status, code: (error as VaniApiError).code }).toEqual({ status, code });
}

describe("giỏ vãng lai", () => {
  it("G52 (đã sửa ở Core 2026-12-24): thanh tiến độ miễn phí giao có ở lệnh xem giỏ và báo giá, khớp gợi ý phí giao", async (ctx) => {
    const { id, api } = await newCart();
    const path = { cart: id };
    await api.POST("/carts/{cart}/lines", { params: { path }, body: { variant_id: await buyableVariant(), quantity: 1 } });
    const cart = unwrap(await api.GET("/carts/{cart}", { params: { path } })).data;
    const quote = unwrap(await api.POST("/checkout/{cart}/quote", { params: { path }, body: {} })).data;
    const shipping = cart.promotion_hints?.filter((hint) => hint.target === "shipping") ?? [];
    if (shipping.length === 0 && !cart.shipping_discount?.amount) return ctx.skip(); // cửa hàng không có khuyến mãi phí giao tự động

    for (const progress of [
      extensionOf(cart, "cart", "vani.promotion-rules")?.free_shipping_progress,
      extensionOf(quote, "quote", "vani.promotion-rules")?.free_shipping_progress,
    ]) {
      expect(progress).toMatchObject({ achieved: shipping.length === 0 });
      expect(progress!.remaining.amount).toBe(shipping.length === 0 ? 0 : Math.min(...shipping.map((hint) => hint.shortfall.amount)));
    }
  });

  it("tạo, thêm (cộng dồn), đổi số lượng, chọn dòng, xoá; thiếu token → 404", async () => {
    const variantId = await buyableVariant();
    const { id, api } = await newCart();
    const path = { cart: id };

    let cart = unwrap(await api.POST("/carts/{cart}/lines", { params: { path }, body: { variant_id: variantId, quantity: 1 } })).data;
    cart = unwrap(await api.POST("/carts/{cart}/lines", { params: { path }, body: { variant_id: variantId, quantity: 1 } })).data;
    expect(cart.lines).toHaveLength(1);
    expect(cart.lines[0]!.quantity).toBe(2);
    const line = cart.lines[0]!.id;

    cart = unwrap(await api.PATCH("/carts/{cart}/lines/{line}", { params: { path: { ...path, line } }, body: { quantity: 1 } })).data;
    expect(cart.item_count).toBe(1);

    // Lệnh xem giỏ có tóm tắt giảm giá (0.5.166, null khi không giảm); lệnh sửa giỏ không có khoá này.
    const viewed = unwrap(await api.GET("/carts/{cart}", { params: { path } })).data;
    expect(viewed).toHaveProperty("discount_summary");
    expect(cart).not.toHaveProperty("discount_summary");

    cart = unwrap(await api.PUT("/carts/{cart}/selection", { params: { path }, body: { mode: "only", line_ids: [] } })).data;
    expect(cart.selected_count).toBe(0);
    expect(cart.checkout_ready).toBe(false);
    cart = unwrap(await api.PUT("/carts/{cart}/selection", { params: { path }, body: { mode: "select", line_ids: [line] } })).data;
    expect(cart.checkout_ready).toBe(true);

    // Thiếu token: không lộ giỏ có tồn tại hay không.
    await expectError(guest.GET("/carts/{cart}", { params: { path } }).then(unwrap), 404, "cart.not_found");

    cart = unwrap(await api.DELETE("/carts/{cart}/lines/{line}", { params: { path: { ...path, line } } })).data;
    expect(cart.lines).toHaveLength(0);
  });

  it("ví voucher (plugin); mã giảm giá không dùng được → meta.rejected_vouchers, không phải lỗi; quote theo địa chỉ", async () => {
    // Một giỏ cho cả hai kiểm tra: tạo giỏ bị giới hạn 30/phút/IP.
    const { id, api, token } = await newCart();
    await api.POST("/carts/{cart}/lines", { params: { path: { cart: id } }, body: { variant_id: await buyableVariant() } });

    // Ví voucher của plugin vani.coupon-code (schema của plugin, strict): chọn mã dùng được → thành mã của giỏ.
    const wallet = unwrap(
      await pluginApi<CouponPaths>("/x/vani-coupon-code", { cartToken: token }).GET("/carts/{cart}/wallet", {
        params: { path: { cart: id } },
      }),
    );
    const usable = wallet.data.find((v) => v.applicable && !v.applied);
    if (usable) {
      const applied = unwrap(
        await api.PUT("/carts/{cart}/vouchers", { params: { path: { cart: id } }, body: { voucher_codes: [usable.code] } }),
      );
      expect(applied.data.voucher_codes).toEqual([usable.code]);
    }

    const result = unwrap(
      await api.PUT("/carts/{cart}/vouchers", { params: { path: { cart: id } }, body: { voucher_codes: ["KHONG-CO-MA-NAY"] } }),
    );
    expect(result.data.voucher_codes).toEqual([]);
    expect(result.meta.rejected_vouchers.map((v) => v.code)).toEqual(["KHONG-CO-MA-NAY"]);

    const province = unwrap(await guest.GET("/address/provinces")).data[0]!;
    const ward = unwrap(await guest.GET("/address/provinces/{province}/wards", { params: { path: { province: province.code } } })).data[0]!;
    const quote = unwrap(
      await api.POST("/checkout/{cart}/quote", {
        params: { path: { cart: id } },
        body: {
          shipping_address: { province_code: province.code, province_name: province.name, ward_code: ward.code, ward_name: ward.name },
        },
      }),
    ).data;
    expect(quote.cart_ready).toBe(true);
    // G42 (Core 0.5.173): dòng báo giá có ảnh + phân loại như dòng giỏ, cho tóm tắt đơn.
    for (const line of quote.lines) {
      expect(typeof line.variant_label).toBe("string");
      expect(line).toHaveProperty("image_url");
    }
    expect(quote.shipping_options.length).toBeGreaterThan(0);
    expect(quote.payment_methods.length).toBeGreaterThan(0);
  });
});

describe.runIf(process.env.VANISHOP_CONTRACT_WRITE === "1")("đặt hàng (ghi dữ liệu thật)", () => {
  it("expected_total lệch → 409; đặt được; gửi lại cùng key → cùng đơn + Idempotent-Replayed; xem đơn bằng token", async () => {
    const { id, api } = await newCart();
    await api.POST("/carts/{cart}/lines", { params: { path: { cart: id } }, body: { variant_id: await buyableVariant() } });
    const province = unwrap(await guest.GET("/address/provinces")).data[0]!;
    const ward = unwrap(await guest.GET("/address/provinces/{province}/wards", { params: { path: { province: province.code } } })).data[0]!;
    const address = {
      province_code: province.code,
      province_name: province.name,
      ward_code: ward.code,
      ward_name: ward.name,
      street_line: "1 Đường Thử",
    };
    const quote = unwrap(
      await api.POST("/checkout/{cart}/quote", { params: { path: { cart: id } }, body: { shipping_address: address } }),
    ).data;
    const body = {
      // Số mới mỗi lần chạy: giá ưu đãi giới hạn số suất theo khách.
      contact: { full_name: "Khách Kiểm Thử", phone: `09${Date.now().toString().slice(-8)}` },
      shipping_address: address,
      shipping_method: quote.shipping_options[0]!.code,
      payment_method: quote.payment_methods.find((m) => m.code === "cod")?.code ?? quote.payment_methods[0]!.code,
      note: "vanishop-nextjs contract test",
    };
    const priced = unwrap(await api.POST("/checkout/{cart}/quote", { params: { path: { cart: id } }, body })).data;

    await expectError(
      api
        .POST("/checkout/{cart}/orders", {
          params: { path: { cart: id }, header: { "Idempotency-Key": crypto.randomUUID() } },
          body: { ...body, expected_total: priced.total.amount + 1 },
        })
        .then(unwrap),
      409,
      "checkout.totals_changed",
    );

    const key = crypto.randomUUID();
    const send = () =>
      api.POST("/checkout/{cart}/orders", {
        params: { path: { cart: id }, header: { "Idempotency-Key": key } },
        body: { ...body, expected_total: priced.total.amount },
      });
    const first = await send();
    const placed = unwrap(first).data;
    const again = await send();
    expect(again.response.headers.get("Idempotent-Replayed")).toBe("true");
    expect(unwrap(again).data.id).toBe(placed.id);

    const order = unwrap(
      await storefrontApi({ orderToken: placed.access_token }).GET("/orders/{order}", { params: { path: { order: placed.id } } }),
    ).data;
    expect(order.number).toBe(placed.number);
    // Next in thẳng phần ngày giờ (`lib/catalog/date.ts`), nên giờ phải là giờ cửa hàng, không phải UTC.
    expect(order.placed_at).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-](?!00:00)\d\d:\d\d$/);
    // G21, G22 (đóng ở Core 0.5.157): trang đơn có khoản thanh toán như lúc đặt; tiền có `formatted`.
    expect(placed.total.formatted).toBe(order.total?.formatted);
    expect(order.payment ?? null).toEqual(placed.payment ?? null);
    // Thanh toán lại chỉ cho cổng online: đơn COD bị từ chối, không đổi đơn.
    if (body.payment_method === "cod") {
      await expectError(
        storefrontApi({ orderToken: placed.access_token })
          .POST("/orders/{order}/payment/retry", { params: { path: { order: placed.id } }, body: {} })
          .then(unwrap),
        422,
        "payment.gateway_unavailable",
      );
    }
    await expectError(guest.GET("/orders/{order}", { params: { path: { order: placed.id } } }).then(unwrap), 404, "http.404");
  });
});

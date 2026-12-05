/**
 * Sau bán (N4): tra cứu đơn, form đổi/trả (G37), huỷ, thao tác bằng Bearer của chủ đơn (G38). Tạo khách và đơn thật →
 * chỉ chạy khi `VANISHOP_CONTRACT_WRITE=1`. Luồng đổi/trả đầy đủ cần đơn đã giao (thao tác của Admin) — Core kiểm ở
 * `StorefrontApiContractTest`.
 */
import { storefrontApi, unwrap, type StorefrontPaths } from "lib/vanishop/client";
import { VaniApiError } from "lib/vanishop/errors";
import { describe, expect, it } from "vitest";

type Client = ReturnType<typeof storefrontApi>;
type CheckoutBody = NonNullable<StorefrontPaths["/checkout/{cart}/orders"]["post"]["requestBody"]>["content"]["application/json"];

const guest = storefrontApi();

async function status(promise: Promise<unknown>): Promise<string> {
  const error = await promise.then(() => null).catch((e: unknown) => e);
  return error instanceof VaniApiError ? `${error.status} ${error.code}` : "ok";
}

async function buyableVariant(): Promise<number> {
  const list = unwrap(await guest.GET("/products", { params: { query: { per_page: 30 } } })).data;
  for (const card of list.filter((p) => p.in_stock && !p.price_hidden)) {
    const product = unwrap(await guest.GET("/products/{slug}", { params: { path: { slug: card.slug } } })).data;
    const variant = product.variants.find((v) => v.is_active && v.availability === "in_stock" && v.price);
    if (variant && product.purchase.is_purchasable) return variant.id;
  }
  throw new Error("dữ liệu demo cần ít nhất một SKU còn hàng");
}

/** Đặt một đơn COD từ giỏ `cart` bằng client `api` (token giỏ hoặc Bearer). */
async function placeCod(api: Client, cart: string, phone: string) {
  unwrap(await api.POST("/carts/{cart}/lines", { params: { path: { cart } }, body: { variant_id: await buyableVariant() } }));
  const province = unwrap(await guest.GET("/address/provinces")).data[0]!;
  const ward = unwrap(await guest.GET("/address/provinces/{province}/wards", { params: { path: { province: province.code } } })).data[0]!;
  const address = {
    province_code: province.code,
    province_name: province.name,
    ward_code: ward.code,
    ward_name: ward.name,
    street_line: "1 Đường Thử",
  };
  const quote = unwrap(await api.POST("/checkout/{cart}/quote", { params: { path: { cart } }, body: { shipping_address: address } })).data;
  const body: CheckoutBody = {
    contact: { full_name: "Khách Sau Bán", phone },
    shipping_address: address,
    shipping_method: quote.shipping_options[0]!.code,
    payment_method: "cod",
  };
  const priced = unwrap(await api.POST("/checkout/{cart}/quote", { params: { path: { cart } }, body })).data;
  return unwrap(
    await api.POST("/checkout/{cart}/orders", {
      params: { path: { cart }, header: { "Idempotency-Key": crypto.randomUUID() } },
      body: { ...body, expected_total: priced.total.amount },
    }),
  ).data;
}

describe.runIf(process.env.VANISHOP_CONTRACT_WRITE === "1")("sau bán (ghi dữ liệu thật)", () => {
  it("khách vãng lai: tra cứu bằng số đơn + SĐT, form đổi/trả của đơn chưa giao là null (G37), huỷ bằng token đơn", async () => {
    const created = unwrap(await guest.POST("/carts", {}));
    const phone = `09${Date.now().toString().slice(-8)}`;
    const placed = await placeCod(storefrontApi({ cartToken: created.meta.token }), created.data.id, phone);
    const owner = storefrontApi({ orderToken: placed.access_token });
    const path = { params: { path: { order: placed.id } } };

    const tracked = unwrap(await guest.GET("/orders/track", { params: { query: { number: placed.number, phone } } })).data;
    expect(tracked.number).toBe(placed.number);
    expect(
      await status(guest.GET("/orders/track", { params: { query: { number: placed.number, phone: "0900000000" } } }).then(unwrap)),
    ).toBe("404 http.404");

    expect(unwrap(await owner.GET("/orders/{order}/returns/form", path)).data).toBeNull();
    expect(await status(guest.GET("/orders/{order}/returns/form", path).then(unwrap))).toBe("404 http.404");

    // Lý do huỷ do VaniShop trả (0.5.166) — Next không giữ danh sách riêng.
    const shown = unwrap(await owner.GET("/orders/{order}", path)).data;
    expect(shown.can_cancel).toBe(true);
    expect(shown.cancellation_reasons.map((r) => r.code)).toContain("changed_mind");
    const cancelled = unwrap(
      await owner.POST("/orders/{order}/cancel", { ...path, body: { reason_code: shown.cancellation_reasons[0]!.code as "changed_mind" } }),
    ).data;
    expect(cancelled.order_status).toBe("cancelled");
    expect(cancelled.can_cancel).toBe(false);
    expect(cancelled.cancellation_reasons).toEqual([]);
  });

  it("G38 (đóng ở Core 0.5.165): khách đăng nhập thao tác /orders/{id}* bằng Bearer, không cần token đơn; Bearer sai → 401", async () => {
    const stamp = Date.now().toString().slice(-8);
    const email = `nextjs-after-${stamp}@example.test`;
    const password = `mk-${stamp}-abc`;
    const session = unwrap(
      await guest.POST("/auth/register", {
        body: { full_name: "Khách Sau Bán", email, phone: `03${stamp}`, password, password_confirmation: password },
      }),
    ) as { meta: { token: string } };
    const me = storefrontApi({ customerToken: session.meta.token });
    try {
      const cart = unwrap(await me.GET("/me/cart")).data;
      const placed = await placeCod(me, cart.id, `03${stamp}`);
      const path = { params: { path: { order: placed.id } } };

      expect(unwrap(await me.GET("/orders/{order}", path)).data.number).toBe(placed.number);
      expect(unwrap(await me.GET("/orders/{order}/returns/form", path)).data).toBeNull();
      expect(
        await status(
          storefrontApi({ customerToken: "sai".repeat(10) })
            .GET("/orders/{order}", path)
            .then(unwrap),
        ),
      ).toBe("401 customer.unauthenticated");
      expect(
        unwrap(await me.POST("/orders/{order}/cancel", { ...path, body: { reason_code: "ordered_by_mistake" } })).data.order_status,
      ).toBe("cancelled");
    } finally {
      unwrap(await me.POST("/me/delete", { body: { password } }));
    }
  });
});

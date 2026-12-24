/**
 * Thị trường, "Giao đến" và set (ADR-059, ADR-061). Ca cần thị trường thứ hai tự bỏ qua khi cửa hàng chỉ bán trong nước; ca
 * tạo giỏ chỉ ghi giỏ vãng lai.
 */
import { storefrontApi, unwrap } from "lib/vanishop/client";
import { VaniApiError } from "lib/vanishop/errors";
import { pickShipTo } from "lib/vanishop/market";
import { describe, expect, it } from "vitest";

const api = storefrontApi();
const { market, currency } = unwrap(await api.GET("/store")).data;
const home = pickShipTo(market, undefined)!;
const abroad = market.options.find((option) => option.currency !== home.currency);

type Client = ReturnType<typeof storefrontApi>;

async function products(client: Client) {
  const list = unwrap(await client.GET("/products", { params: { query: { per_page: 48 } } })).data;
  return Promise.all(
    list.map(async (card) => unwrap(await client.GET("/products/{slug}", { params: { path: { slug: card.slug } } })).data),
  );
}

async function cartWith(variant: number) {
  const { data, meta } = unwrap(await api.POST("/carts", {}));
  const client = storefrontApi({ cartToken: meta.token });
  const path = { path: { cart: data.id } };
  unwrap(await client.POST("/carts/{cart}/lines", { params: path, body: { variant_id: variant, quantity: 2 } }));
  return { client, path };
}

async function failure(promise: Promise<unknown>): Promise<VaniApiError> {
  const error = await promise.then(() => null).catch((e: unknown) => e);
  if (!(error instanceof VaniApiError)) throw new Error("mong API từ chối");
  return error;
}

describe("thị trường", () => {
  it("`GET /store`: thị trường đang xem có trong danh sách nước; tiền tệ khớp", () => {
    expect(market.options.length).toBeGreaterThan(0);
    expect(home.market).toBe(market.current);
    expect(currency.currency).toBe(home.currency);
    expect(new Set(market.options.map((option) => option.country)).size).toBe(market.options.length);
  });

  it("mã thị trường lạ → như không gửi", async () => {
    const { data } = unwrap(await storefrontApi({ market: "khong-co" }).GET("/store"));
    expect(data.market.current).toBe(market.current);
  });

  it("đổi giỏ sang nước không giao tới → 422 ở ô `country`", async () => {
    const { data, meta } = unwrap(await api.POST("/carts", {}));
    const error = await failure(
      storefrontApi({ cartToken: meta.token })
        .PUT("/carts/{cart}/market", { params: { path: { cart: data.id } }, body: { country: "AQ" } })
        .then(unwrap),
    );
    expect(`${error.status} ${error.code}`).toBe("422 validation.failed");
    expect(error.details).toMatchObject([{ field: "country" }]);
  });

  it("G48 (đã sửa ở Core 2026-12-24): mỗi nước trong `market.options` nói rõ dùng tỉnh/phường hay thành phố, ô nào bắt buộc (như form Blade)", () => {
    for (const option of market.options) {
      expect(option).toMatchObject({
        international: expect.any(Boolean),
        region_required: expect.any(Boolean),
        postal_code_required: expect.any(Boolean),
      });
    }
  });
});

describe.skipIf(!abroad)("thị trường thứ hai", () => {
  const there = storefrontApi({ market: abroad?.market });

  it("giá, lọc giá và cách định dạng theo tiền tệ của thị trường", async () => {
    expect(unwrap(await there.GET("/store")).data.currency.currency).toBe(abroad!.currency);
    const list = unwrap(await there.GET("/products", { params: { query: { per_page: 12, sort: "price_asc" } } }));
    const prices = list.data.flatMap((card) => (card.price ? [card.price.min] : []));
    expect(prices.length).toBeGreaterThan(0);
    expect(new Set(prices.map((price) => price.currency))).toEqual(new Set([abroad!.currency]));
    const cap = prices[0]!.amount;
    const cheap = unwrap(await there.GET("/products", { params: { query: { price_max: cap } } })).data;
    expect(cheap.length).toBeGreaterThan(0);
    for (const card of cheap) expect(card.price!.min.amount).toBeLessThanOrEqual(cap);
  });

  it("đổi nước của giỏ: tính lại giá, giữ tiền tệ dù header khác; báo giá có phí quốc tế và báo thuế nhập khẩu", async () => {
    const product = (await products(there)).find(
      (p) => p.purchase.is_purchasable && p.variants.some((v) => v.price && v.availability === "in_stock"),
    )!;
    const { client, path } = await cartWith(product.variants.find((v) => v.price && v.availability === "in_stock")!.id);
    const before = unwrap(await client.GET("/carts/{cart}", { params: path })).data;
    expect(before.subtotal.currency).toBe(home.currency);

    unwrap(await client.PUT("/carts/{cart}/market", { params: path, body: { country: abroad!.country } }));
    const after = unwrap(await client.GET("/carts/{cart}", { params: path })).data;
    expect(after.subtotal.currency).toBe(abroad!.currency);
    expect(after.lines[0]!.unit_price?.currency).toBe(abroad!.currency);

    const address = { country_code: abroad!.country, street_line: "1 Main St", city: "Austin", region: "TX", postal_code: "78701" };
    const quote = unwrap(await client.POST("/checkout/{cart}/quote", { params: path, body: { shipping_address: address } })).data;
    expect(quote.import_duties_excluded).toBe(true);
    expect(quote.total.currency).toBe(abroad!.currency);

    // Địa chỉ ở nước dùng tiền tệ khác với giỏ → từ chối, không trộn tiền tệ.
    const mismatch = await failure(
      client
        .POST("/checkout/{cart}/orders", {
          params: { ...path, header: { "Idempotency-Key": crypto.randomUUID() } },
          body: {
            contact: { full_name: "Khách Quốc Tế", phone: "+15125550123" },
            shipping_address: { country_code: home.country },
            payment_method: "cod",
            expected_total: quote.total.amount,
          },
        })
        .then(unwrap),
    );
    expect((mismatch.details as { issues: { code: string }[] }).issues.map((issue) => issue.code)).toContain("country_currency_mismatch");
  });

  it("SKU chưa bán ở thị trường: giỏ báo `not_in_market` và không cho chọn; trang sản phẩm có giá null", async () => {
    const unsold = (await products(there)).filter((p) => !p.price && !p.price_hidden);
    const local = (await products(api)).find((p) => unsold.some((u) => u.id === p.id) && p.purchase.is_purchasable);
    if (!local) return; // mọi sản phẩm đã có giá ở thị trường này
    const variant = local.variants.find((v) => v.price && v.availability !== "out_of_stock")!;
    const { client, path } = await cartWith(variant.id);
    const cart = unwrap(await client.PUT("/carts/{cart}/market", { params: path, body: { country: abroad!.country } })).data;
    expect(cart.lines[0]!.issues).toContain("not_in_market");
    expect(cart.lines[0]!.selected).toBe(false);
    expect(cart.checkout_ready).toBe(false);
  });

  it("G51 (đã sửa ở Core 2026-12-24): thẻ sản phẩm chưa bán ở thị trường đang xem phân biệt được với hết hàng", async () => {
    const cards = unwrap(await there.GET("/products", { params: { query: { per_page: 48 } } })).data;
    const local = new Map(unwrap(await api.GET("/products", { params: { query: { per_page: 48 } } })).data.map((p) => [p.id, p.in_stock]));
    const unsold = cards.filter((card) => !card.price && !card.price_hidden && local.get(card.id));
    expect(unsold.length, "dữ liệu cần một sản phẩm chưa có giá ở thị trường này").toBeGreaterThan(0);
    for (const card of unsold) expect(card).toMatchObject({ availability_status: "not_in_market" });
  });

  it("G49 (đã sửa ở Core 2026-12-24): SKU còn hàng nhưng chưa bán ở thị trường đang xem không được mang `out_of_stock`", async () => {
    const local = new Map((await products(api)).flatMap((p) => p.variants.map((v) => [v.id, v.availability])));
    for (const product of await products(there)) {
      for (const variant of product.variants.filter((v) => v.is_active && !v.price)) {
        if (local.get(variant.id) === "in_stock") expect(variant.availability).toBe("not_in_market");
      }
    }
  });
});

describe("set bán một SKU (ADR-059)", () => {
  it("trang sản phẩm, giỏ và báo giá liệt kê cùng các món; số lượng nhân theo dòng", async () => {
    const set = (await products(api)).find((p) => p.variants.some((v) => v.components.length && v.availability === "in_stock"));
    expect(set, "dữ liệu demo cần một set còn hàng").toBeDefined();
    const variant = set!.variants.find((v) => v.components.length && v.availability === "in_stock")!;
    const expected = variant.components.map((item) => [item.variant_id, item.quantity * 2]);
    const { client, path } = await cartWith(variant.id);
    const cart = unwrap(await client.GET("/carts/{cart}", { params: path })).data;
    const quote = unwrap(await client.POST("/checkout/{cart}/quote", { params: path, body: {} })).data;
    for (const line of [cart.lines[0]!, quote.lines[0]!]) {
      expect(line.components?.map((item) => [item.variant_id, item.quantity])).toEqual(expected);
    }
  });
});

/**
 * Tài khoản khách: đăng ký → hồ sơ, địa chỉ, nhận tin, gộp giỏ khi đăng nhập, đơn, xuất dữ liệu, đăng xuất, xoá
 * tài khoản. Tạo khách thật trong VaniShop (xoá ở cuối) → chỉ chạy khi `VANISHOP_CONTRACT_WRITE=1`.
 */
import { pluginApi, storefrontApi, unwrap } from "lib/vanishop/client";
import { contract } from "lib/vanishop/contract";
import type { paths as CouponPaths } from "lib/vanishop/generated/plugins/CouponCode";
import type { paths as OtpPaths } from "lib/vanishop/generated/plugins/PhoneOtpLogin";
import type { paths as WishlistPaths } from "lib/vanishop/generated/plugins/Wishlist";
import type { paths as LoyaltyPaths } from "lib/vanishop/generated/plugins/Loyalty";
import { isSessionToken } from "lib/vanishop/session";
import otpSpec from "../../api/custom/plugin/PhoneOtpLogin/openapi.json";
import { VaniApiError } from "lib/vanishop/errors";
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

async function status(promise: Promise<unknown>): Promise<string> {
  const error = await promise.then(() => null).catch((e: unknown) => e);
  return error instanceof VaniApiError ? `${error.status} ${error.code}` : "ok";
}

describe.runIf(process.env.VANISHOP_CONTRACT_WRITE === "1")("tài khoản khách (ghi dữ liệu thật)", () => {
  it("đăng ký, hồ sơ, địa chỉ, nhận tin, gộp giỏ, đơn, xuất dữ liệu, đăng xuất, xoá tài khoản", async () => {
    const stamp = Date.now().toString().slice(-8);
    const email = `nextjs-contract-${stamp}@example.test`;
    const password = `mk-${stamp}-abc`;
    const registered = unwrap(
      await guest.POST("/auth/register", {
        body: { full_name: "Khách Hợp Đồng", email, phone: `09${stamp}`, password, password_confirmation: password, device: "contract" },
      }),
    );
    // Demo tự chấp nhận đăng ký; cửa hàng bắt xác minh trả 202 (không có meta) → không kiểm tiếp được.
    expect("meta" in registered).toBe(true);
    const first = (registered as { meta: { token: string } }).meta.token;
    let me = storefrontApi({ customerToken: first });

    const profile = unwrap(await me.PATCH("/me", { body: { full_name: "Khách Đã Sửa", gender: "female" } })).data;
    expect(profile.full_name).toBe("Khách Đã Sửa");

    const province = unwrap(await guest.GET("/address/provinces")).data[0]!;
    const ward = unwrap(await guest.GET("/address/provinces/{province}/wards", { params: { path: { province: province.code } } })).data[0]!;
    const address = unwrap(
      await me.POST("/me/addresses", {
        body: {
          full_name: "Người Nhận",
          phone: "0912345678",
          province_code: province.code,
          ward_code: ward.code,
          street_line: "1 Đường Thử",
        },
      }),
    ).data;
    expect(address.province_name).toBe(province.name);
    const edited = unwrap(
      await me.PATCH("/me/addresses/{address}", { params: { path: { address: address.id } }, body: { is_default: true } }),
    ).data;
    expect(edited.is_default).toBe(true);
    unwrap(await me.DELETE("/me/addresses/{address}", { params: { path: { address: address.id } } }));
    expect(unwrap(await me.GET("/me/addresses")).data).toEqual([]);

    const consents = unwrap(await me.PUT("/me/consents", { body: { channel: "email", purpose: "marketing", granted: true } })).data;
    expect(consents.find((c) => c.channel === "email")?.granted).toBe(true);

    // G33 (đóng ở Core 0.5.162): map giá thành viên có schema giá trị; khách demo không thuộc nhóm → `{}`.
    const card = unwrap(await guest.GET("/products", { params: { query: { per_page: 1 } } })).data[0]!;
    const memberPrices = unwrap(await me.GET("/me/prices", { params: { query: { "product_ids[]": [card.id] } } })).data;
    expect(memberPrices.prices).toEqual({});

    // G3 (đóng ở Core 0.5.163): trang tài khoản của plugin — dữ liệu qua API của plugin.
    const wishlist = pluginApi<WishlistPaths>("/x/vani-wishlist", { customerToken: first });
    expect(unwrap(await wishlist.POST("/items", { body: { product_id: card.id } })).data.ids).toContain(card.id);
    expect(unwrap(await wishlist.GET("/items")).data.map((item) => item.product_id)).toContain(card.id);
    expect(unwrap(await wishlist.DELETE("/items/{product}", { params: { path: { product: card.id } } })).data.ids).not.toContain(card.id);
    const mine = unwrap(await pluginApi<CouponPaths>("/x/vani-coupon-code", { customerToken: first }).GET("/mine")).data;
    expect(Array.isArray(mine.usable)).toBe(true);

    // vani.loyalty: khách mới chưa có điểm → không có trường đổi điểm ở checkout.
    const loyalty = pluginApi<LoyaltyPaths>("/x/vani-loyalty", { customerToken: first });
    expect(unwrap(await loyalty.GET("/me")).data).toMatchObject({ available: 0, pending: 0 });
    expect(unwrap(await loyalty.GET("/me/ledger", { params: { query: { page: 1 } } })).meta.total).toBe(0);

    // Đổi mật khẩu (Core 2026-12-16): giữ phiên đang gọi, phiên khác nhận 401. Token do server quyết định dạng (Sanctum).
    expect(isSessionToken(first)).toBe(true);
    const other = unwrap(await guest.POST("/auth/login", { body: { email, password, device: "contract-2" } })).meta.token;
    unwrap(await me.PUT("/me/password", { body: { current_password: password, password, password_confirmation: password } }));
    expect(await status(me.GET("/me").then(unwrap))).toBe("ok");
    expect(await status(storefrontApi({ customerToken: other }).GET("/me").then(unwrap))).toBe("401 customer.unauthenticated");

    // Đăng xuất: token cũ hết hiệu lực.
    unwrap(await me.POST("/auth/logout", {}));
    expect(await status(me.GET("/me").then(unwrap))).toBe("401 customer.unauthenticated");

    // Giỏ vãng lai gộp vào tài khoản khi đăng nhập.
    const created = unwrap(await guest.POST("/carts", {}));
    const cartApi = storefrontApi({ cartToken: created.meta.token });
    const variant = await buyableVariant();
    unwrap(
      await cartApi.POST("/carts/{cart}/lines", {
        params: { path: { cart: created.data.id } },
        body: { variant_id: variant, quantity: 1 },
      }),
    );
    const session = unwrap(await cartApi.POST("/auth/login", { body: { email, password, device: "contract", cart_id: created.data.id } }));
    me = storefrontApi({ customerToken: session.meta.token });
    const cart = unwrap(await me.GET("/me/cart")).data;
    expect(cart.lines.map((l) => l.variant_id)).toContain(variant);

    const orders = unwrap(await me.GET("/me/orders", { params: { query: { page: 1, per_page: 10 } } }));
    expect(orders.meta.total).toBe(0);
    expect(unwrap(await me.GET("/me/export"))).toBeTruthy();

    const check = unwrap(await me.GET("/me/delete")).data;
    expect(check.deletable).toBe(true);
    unwrap(await me.POST("/me/delete", { body: { password } }));
    expect(await status(me.GET("/me").then(unwrap))).toBe("401 customer.unauthenticated");
  });

  it("G28, G29 (đóng ở Core 0.5.160): ví voucher nhận Bearer; phản hồi đăng nhập có gộp giỏ khớp schema đóng", async () => {
    const stamp = Date.now().toString().slice(-8);
    const email = `nextjs-gap-${stamp}@example.test`;
    const password = `mk-${stamp}-abc`;
    unwrap(
      await guest.POST("/auth/register", {
        body: { full_name: "Khách Gap", email, phone: `07${stamp}`, password, password_confirmation: password },
      }),
    );
    const created = unwrap(await guest.POST("/carts", {}));
    const raw = await fetch(`${process.env.VANISHOP_URL ?? "http://vanishop.test"}/api/storefront/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", "X-Vani-Cart-Token": created.meta.token },
      body: JSON.stringify({ email, password, cart_id: created.data.id }),
    });
    const session = (await raw.json()) as { meta: { token: string } };
    const me = storefrontApi({ customerToken: session.meta.token });
    try {
      const login = contract().validate("POST", "/api/storefront/v1/auth/login", raw.status, session);
      const cart = unwrap(await me.GET("/me/cart")).data;
      const wallet = await status(
        pluginApi<CouponPaths>("/x/vani-coupon-code", { customerToken: session.meta.token })
          .GET("/carts/{cart}/wallet", { params: { path: { cart: cart.id } } })
          .then(unwrap),
      );
      expect({ wallet, undocumented: login.status === "valid" ? (login.undocumented ?? []) : ["invalid"] }).toEqual({
        wallet: "ok",
        undocumented: [],
      });
    } finally {
      unwrap(await me.POST("/me/delete", { body: { password } }));
    }
  });

  it("đăng nhập sai → 401 customer.invalid_credentials", async () => {
    expect(
      await status(guest.POST("/auth/login", { body: { email: "khong-co@example.test", password: "sai-mat-khau" } }).then(unwrap)),
    ).toBe("401 customer.invalid_credentials");
  });
});

describe("trang tài khoản của plugin và huỷ nhận tin", () => {
  it("G3 (đóng ở Core 0.5.163): /store → account_pages có mục của wishlist và coupon-code (demo bật cả hai)", async () => {
    const pages = unwrap(await guest.GET("/store")).data.account_pages.map((page) => `${page.plugin}:${page.key}`);
    expect(pages).toEqual(expect.arrayContaining(["vani.loyalty:loyalty", "vani.wishlist:wishlist", "vani.coupon-code:vouchers"]));
  });

  it("G34 (đóng ở Core 0.5.163): token huỷ nhận tin sai → 422 customer.unsubscribe_invalid", async () => {
    expect(await status(guest.POST("/auth/unsubscribe", { body: { token: "sai.email.khong-dung" } }).then(unwrap))).toBe(
      "422 customer.unsubscribe_invalid",
    );
  });
});

describe("link trong email tài khoản", () => {
  it("đặt lại mật khẩu, xác minh email: nhận `email` + `token`; token sai → 422 có mã lỗi", async () => {
    const body = { email: "khong-co@example.test", token: "x".repeat(64) };
    const password = "mat-khau-moi-123";
    expect(await status(guest.POST("/auth/email/verify", { body }).then(unwrap))).toMatch(/^422 customer\./);
    expect(
      await status(guest.POST("/auth/password/reset", { body: { ...body, password, password_confirmation: password } }).then(unwrap)),
    ).toMatch(/^422 customer\./);
  });
});

describe("GET /auth/social", () => {
  it("G32 (đóng ở Core 0.5.162): danh sách nhà cung cấp có schema phần tử (demo: chưa bật → [])", async () => {
    const providers = unwrap(await guest.GET("/auth/social")).data;
    expect(Array.isArray(providers)).toBe(true);
    for (const provider of providers) expect(typeof provider.code).toBe("string");
  });
});

describe("đăng nhập OTP SĐT (plugin vani.phone-otp-login)", () => {
  const otp = pluginApi<OtpPaths>("/x/vani-phone-otp-login");

  it("G31 (đóng ở Core 0.5.161): mã sai → 422 customer.otp_invalid, thân lỗi khai báo theo error.v1", async () => {
    expect(await status(otp.POST("/otp/verify", { body: { phone: "0987000111", code: "000000", device: "contract" } }).then(unwrap))).toBe(
      "422 customer.otp_invalid",
    );
  });

  it("G30 (đóng ở Core 0.5.161): otp/verify nhận cart_id để gộp giỏ vãng lai như /auth/login", () => {
    const body = otpSpec.paths["/otp/verify"].post.requestBody.content["application/json"].schema.properties;
    expect(Object.keys(body)).toContain("cart_id");
  });
});

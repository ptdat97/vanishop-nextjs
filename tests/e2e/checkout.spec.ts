/**
 * Luồng mua của khách vãng lai qua giao diện: PDP → giỏ (ví voucher) → thanh toán → trang đơn.
 */
import { expect, test, type Page } from "@playwright/test";

const API = `${process.env.VANISHOP_URL ?? "http://vanishop.test"}/api/storefront/v1`;

type Card = { slug: string; in_stock: boolean; price_hidden: boolean };
type Variant = { sku: string; is_active: boolean; availability: string; price: unknown };

/** SKU còn hàng lấy từ API (dữ liệu demo đổi theo thời gian). */
async function buyableSku(): Promise<{ slug: string; sku: string }> {
  const list = (await (await fetch(`${API}/products?per_page=30`)).json()) as { data: Card[] };
  for (const card of list.data.filter((p) => p.in_stock && !p.price_hidden)) {
    const { data } = (await (await fetch(`${API}/products/${card.slug}`)).json()) as {
      data: { variants: Variant[]; purchase: { is_purchasable: boolean } };
    };
    const variant = data.variants.find((v) => v.is_active && v.availability === "in_stock" && v.price);
    if (variant && data.purchase.is_purchasable) return { slug: card.slug, sku: variant.sku };
  }
  throw new Error("dữ liệu demo cần ít nhất một SKU còn hàng");
}

async function addToCart(page: Page): Promise<void> {
  const { slug, sku } = await buyableSku();
  await page.goto(`/san-pham/${slug}?sku=${encodeURIComponent(sku)}`);
  await page.getByRole("button", { name: "Thêm vào giỏ" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Đã thêm vào giỏ" })).toBeVisible();
}

test("thêm vào giỏ, dùng mã từ ví voucher, sang thanh toán", async ({ page }) => {
  await addToCart(page);
  await page.goto("/gio-hang");
  await expect(page.getByRole("heading", { name: "Giỏ hàng" })).toBeVisible();

  const wallet = page.locator('[data-plugin="vani.coupon-code"]');
  if (await wallet.count()) {
    await wallet.getByRole("button", { name: "Dùng" }).first().click();
    await expect(wallet.getByText("Đang dùng")).toBeVisible();
  }

  await page.getByRole("link", { name: "Thanh toán" }).click();
  await expect(page).toHaveURL(/\/thanh-toan$/);
  // Checkout một trang: đầu trang tối giản (không menu site), tóm tắt có ảnh/số lượng.
  await expect(page.getByRole("heading", { name: "Thanh toán" })).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Đặt hàng" })).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "Tóm tắt đơn hàng" })
      .getByLabel(/^Số lượng \d+$/)
      .first(),
  ).toBeVisible();
  await expect(page.locator("footer")).toHaveCount(0);
});

test("thanh tiến độ miễn phí giao ở giỏ và thanh toán, chỉ nhắc một lần", async ({ page }) => {
  const { data } = (await (await fetch(`${API}/store`)).json()) as { data: { plugins: Record<string, unknown> } };
  test.skip(!data.plugins["vani.promotion-rules"], "cửa hàng tắt plugin khuyến mãi");
  await addToCart(page);
  for (const path of ["/gio-hang", "/thanh-toan"]) {
    await page.goto(path);
    const bar = page.locator("[data-free-shipping-progress]");
    test.skip((await bar.count()) === 0 && path === "/gio-hang", "cửa hàng không có khuyến mãi phí giao tự động");
    await expect(bar.getByRole("progressbar")).toHaveAttribute("aria-valuenow", /^\d+$/);
    await expect(page.locator("[data-promotion-hints]")).toHaveCount(0);
  }
});

test("trang giỏ có sản phẩm đã xem gần đây, trừ món đang trong giỏ", async ({ page }) => {
  const { data } = (await (await fetch(`${API}/store`)).json()) as { data: { plugins: Record<string, { recent_on_cart?: boolean }> } };
  test.skip(!data.plugins["vani.recently-viewed"]?.recent_on_cart, "cửa hàng không bật mục này ở trang giỏ");
  const list = (await (await fetch(`${API}/products?per_page=30`)).json()) as { data: Card[] };
  const { slug } = await buyableSku();
  const seen = list.data.find((card) => card.slug !== slug)!;
  const viewed = page.waitForResponse((response) => response.url().endsWith("/api/product-views"));
  await page.goto(`/san-pham/${seen.slug}`);
  await viewed;
  await addToCart(page);
  await page.goto("/gio-hang");
  const recent = page.locator('[data-plugin="vani.recently-viewed"]');
  await expect(recent.locator(`[data-vani-product="${seen.slug}"]`)).toBeVisible();
  await expect(recent.locator(`[data-vani-product="${slug}"]`)).toHaveCount(0);
});

test.describe(() => {
  test.skip(process.env.VANISHOP_CONTRACT_WRITE !== "1", "đặt hàng ghi dữ liệu thật: đặt VANISHOP_CONTRACT_WRITE=1");

  test("đặt hàng COD → trang đơn; tải lại vẫn xem được", async ({ page }) => {
    // Số mới mỗi lần chạy: giá ưu đãi giới hạn số suất theo khách.
    const phone = `09${Date.now().toString().slice(-8)}`;
    await addToCart(page);
    await page.goto("/thanh-toan");

    await page.getByLabel("Họ tên").fill("Khách E2E");
    await page.getByLabel("Số điện thoại").fill(phone);
    const province = page.getByLabel("Tỉnh/Thành phố");
    await province.selectOption({ index: 1 });
    const ward = page.getByLabel("Phường/Xã");
    await expect(ward).toBeEnabled();
    await ward.selectOption({ index: 1 });
    await page.getByLabel("Số nhà, đường").fill("1 Đường E2E");
    await page.locator('input[name="shipping_method"]').first().check();
    await page.locator('input[name="payment_method"][value="cod"]').check();

    const total = page.locator("[data-total]");
    await expect(total).not.toHaveText("");
    await page.getByRole("button", { name: "Đặt hàng" }).click();

    await expect(page).toHaveURL(/\/don-hang\/[0-9A-Z]{26}\?moi=1$/);
    await expect(page.getByRole("status").filter({ hasText: "Đặt hàng thành công" })).toBeVisible();
    const number = await page.getByRole("heading", { level: 1 }).textContent();

    await page.goto(page.url().replace("?moi=1", ""));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(number ?? "");

    // Sau bán (N4): tra cứu bằng số đơn + SĐT, rồi huỷ đơn trên trang đơn.
    const orderUrl = page.url();
    await page.goto("/tra-cuu-don");
    await page.getByLabel("Số đơn").fill((number ?? "").replace("Đơn ", ""));
    await page.getByLabel("Số điện thoại đặt hàng").fill(phone);
    await page.getByRole("button", { name: "Tra cứu" }).click();
    await expect(page.getByRole("heading", { level: 2, name: number ?? "" })).toBeVisible();
    // Giờ cửa hàng dù máy chủ Next hay trình duyệt ở múi giờ khác.
    const today = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });
    const [day, time] = today.format(new Date()).split(", ");
    await expect(page.getByLabel(number ?? "", { exact: true }).getByText(`${day} ${time!.slice(0, 2)}:`)).toHaveCount(1);

    await page.goto(orderUrl);
    // Huỷ xong trang làm mới: khối huỷ không còn, trạng thái đơn đổi.
    await page.getByLabel("Lý do").selectOption("changed_mind");
    await page.getByRole("button", { name: "Huỷ đơn" }).click();
    await expect(page.getByText(/^Đã huỷ · /)).toBeVisible();
    await expect(page.getByRole("button", { name: "Huỷ đơn" })).toHaveCount(0);
  });
});

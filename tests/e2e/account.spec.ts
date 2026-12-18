/**
 * Tài khoản qua giao diện. Tạo khách thật (xoá ở cuối) → chỉ chạy khi `VANISHOP_CONTRACT_WRITE=1`.
 */
import { expect, test } from "@playwright/test";

const API = `${process.env.VANISHOP_URL ?? "http://vanishop.test"}/api/storefront/v1`;

async function buyable(): Promise<{ slug: string; sku: string }> {
  const list = (await (await fetch(`${API}/products?per_page=30`)).json()) as {
    data: { slug: string; in_stock: boolean; price_hidden: boolean }[];
  };
  for (const card of list.data.filter((p) => p.in_stock && !p.price_hidden)) {
    const { data } = (await (await fetch(`${API}/products/${card.slug}`)).json()) as {
      data: {
        variants: { sku: string; is_active: boolean; availability: string; price: unknown }[];
        purchase: { is_purchasable: boolean };
      };
    };
    const variant = data.variants.find((v) => v.is_active && v.availability === "in_stock" && v.price);
    if (variant && data.purchase.is_purchasable) return { slug: card.slug, sku: variant.sku };
  }
  throw new Error("dữ liệu demo cần ít nhất một SKU còn hàng");
}

test.skip(process.env.VANISHOP_CONTRACT_WRITE !== "1", "tạo khách thật: đặt VANISHOP_CONTRACT_WRITE=1");

test("đăng ký → tài khoản → đăng xuất → đăng nhập gộp giỏ → xoá tài khoản", async ({ page }) => {
  const stamp = Date.now().toString().slice(-8);
  const email = `nextjs-e2e-${stamp}@example.test`;
  const password = `mk-${stamp}-abc`;

  await page.goto("/tai-khoan/dang-ky");
  await page.getByLabel("Họ tên").fill("Khách E2E");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Số điện thoại").fill(`08${stamp}`);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await page.getByLabel("Nhập lại mật khẩu").fill(password);
  await page.getByRole("button", { name: "Tạo tài khoản" }).click();
  await expect(page).toHaveURL(/\/tai-khoan$/);
  await expect(page.getByRole("heading", { name: /Xin chào, Khách E2E/ })).toBeVisible();

  await page.getByRole("button", { name: "Đăng xuất" }).click();
  await expect(page).toHaveURL(/\/$/);

  // Giỏ vãng lai rồi đăng nhập: giỏ được gộp vào tài khoản.
  const { slug, sku } = await buyable();
  await page.goto(`/san-pham/${slug}?sku=${encodeURIComponent(sku)}`);
  await page.getByRole("button", { name: "Thêm vào giỏ" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Đã thêm vào giỏ" })).toBeVisible();

  await page.goto("/tai-khoan/dang-nhap?quay-lai=/gio-hang");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page).toHaveURL(/\/gio-hang$/);
  await expect(page.getByRole("link", { name: "Thanh toán" })).toBeVisible();

  // Trang tài khoản của plugin (G3): nút tim ở trang sản phẩm → trang yêu thích; mục menu theo store.account_pages.
  await page.goto(`/san-pham/${slug}`);
  await page.getByRole("button", { name: "♡ Yêu thích" }).click();
  await expect(page.getByRole("button", { name: "♥ Đã yêu thích" })).toBeVisible();
  await page.goto("/tai-khoan");
  await page.getByRole("link", { name: /yêu thích/i }).click();
  await expect(page).toHaveURL(/\/tai-khoan\/yeu-thich$/);
  await page.getByRole("button", { name: "Bỏ khỏi yêu thích" }).click();
  await expect(page.getByText("Chưa có sản phẩm nào.")).toBeVisible();
  await page.goto("/tai-khoan/ma-giam-gia");
  await expect(page.getByRole("heading", { name: "Mã giảm giá của tôi" })).toBeVisible();

  await page.goto("/tai-khoan/diem-thuong");
  await expect(page.getByRole("heading", { name: "Điểm thưởng" })).toBeVisible();

  await page.goto("/tai-khoan/xoa");
  await page.getByLabel("Nhập mật khẩu để xác nhận").fill(password);
  await page.getByRole("button", { name: "Xoá vĩnh viễn" }).click();
  await expect(page).toHaveURL(/\/\?da-xoa-tai-khoan=1$/);
});

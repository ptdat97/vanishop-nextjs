/**
 * Đăng nhập OTP SĐT (plugin `vani.phone-otp-login`, bật trong demo). Không xin mã thật (không gửi SMS): chỉ kiểm đường
 * đi giữa các trang và lỗi mã sai từ API.
 */
import { expect, test } from "@playwright/test";

test("trang đăng nhập → đăng nhập bằng SĐT → nhập mã sai báo lỗi", async ({ page }) => {
  await page.goto("/tai-khoan/dang-nhap");
  await page.getByRole("link", { name: "Đăng nhập bằng số điện thoại" }).click();
  await expect(page.getByRole("heading", { name: "Đăng nhập bằng số điện thoại" })).toBeVisible();

  await page.goto("/tai-khoan/dang-nhap/sdt/nhap-ma?sdt=0987000111&kenh=sms&het-han=300");
  await expect(page.getByRole("status")).toContainText("0987000111 qua sms, hiệu lực khoảng 5 phút");
  await page.getByLabel("Mã", { exact: true }).fill("000000");
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Mã xác thực không đúng" })).toBeVisible();
  await expect(page).toHaveURL(/\/tai-khoan\/dang-nhap\/sdt\/nhap-ma/);
});

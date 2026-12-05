/**
 * Link huỷ nhận tin trong email (G34): mở link chỉ hỏi lại; bấm nút mới gọi API. Token sai → báo lỗi, không huỷ gì.
 */
import { expect, test } from "@playwright/test";

test("trang huỷ nhận tin: token sai báo lỗi sau khi bấm xác nhận", async ({ page }) => {
  await page.goto("/huy-nhan-tin/sai.email.khong-dung");
  await expect(page.getByRole("heading", { name: "Huỷ nhận ưu đãi" })).toBeVisible();
  await page.getByRole("button", { name: "Huỷ nhận ưu đãi" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Link huỷ nhận tin không đúng" })).toBeVisible();
});

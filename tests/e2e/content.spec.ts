/**
 * Trang plugin nội dung (N5) cùng đường dẫn với Blade: tin tức, trang, lookbook, combo, ưu đãi; yêu thích của khách vãng lai.
 */
import { expect, test } from "@playwright/test";

const API = `${process.env.VANISHOP_URL ?? "http://vanishop.test"}/api/storefront/v1`;

test("tin tức → bài viết; trang nội dung", async ({ page }) => {
  await page.goto("/tin-tuc");
  await expect(page.getByRole("heading", { name: "Tin tức", level: 1 })).toBeVisible();
  await page
    .locator("main ul a, ul a")
    .filter({ has: page.locator("span.font-medium") })
    .first()
    .click();
  await expect(page).toHaveURL(/\/tin-tuc\/[^/]+$/);
  await expect(page.locator("article h1")).toBeVisible();
  await expect(page.locator("article .prose")).not.toBeEmpty();

  await page.goto("/trang/gioi-thieu");
  await expect(page.locator("article h1")).toBeVisible();
});

test("lookbook → chi tiết; ưu đãi", async ({ page }) => {
  await page.goto("/lookbook");
  await expect(page.getByRole("heading", { name: "Lookbook", level: 1 })).toBeVisible();
  await page.locator('a[href^="/lookbook/"]').first().click();
  await expect(page).toHaveURL(/\/lookbook\/[^/]+$/);
  await expect(page.locator('a[target="_blank"] img').first()).toBeVisible();

  await page.goto("/uu-dai");
  await expect(page.getByRole("heading", { name: "Ưu đãi", level: 1 })).toBeVisible();
  await expect(page.locator("[data-campaign]").first()).toBeVisible();
  await page.getByRole("link", { name: "Đang diễn ra" }).click();
  await expect(page).toHaveURL(/\/uu-dai\?status=running$/);
  await expect(page.getByRole("link", { name: "Đang diễn ra" })).toHaveAttribute("aria-current", "page");
});

test("trang sản phẩm thuộc combo có khung Mua trọn bộ (G20)", async ({ page }) => {
  const { data } = (await (await fetch(`${API}/x/vani-bundles/bundles`)).json()) as {
    data: { id: number; items: { product: { slug: string } }[] }[];
  };
  test.skip(data.length === 0, "dữ liệu demo không có combo");
  await page.goto(`/san-pham/${data[0]!.items[0]!.product.slug}`);
  const section = page.locator('[data-plugin="vani.bundles"]');
  await expect(section.getByRole("heading", { name: "Mua trọn bộ", level: 2 })).toBeVisible();
  await expect(section.locator(`[data-bundle="${data[0]!.id}"]`)).toBeVisible();
});

test("combo: chọn phân loại từng món rồi thêm cả bộ vào giỏ", async ({ page }) => {
  const { data } = (await (await fetch(`${API}/x/vani-bundles/bundles`)).json()) as {
    data: { id: number; available: boolean; items: { variants: { id: number; available: boolean }[] }[] }[];
  };
  const bundle = data.find((b) => b.available);
  test.skip(!bundle, "dữ liệu demo không có combo còn hàng");
  await page.goto("/combo");
  const section = page.locator(`[data-bundle="${bundle!.id}"]`);
  const selects = section.locator("select");
  for (const [index, item] of bundle!.items.entries()) {
    await selects.nth(index).selectOption(String(item.variants.find((v) => v.available)!.id));
  }
  await section.getByRole("button", { name: "Thêm cả combo vào giỏ" }).click();
  await expect(section.getByRole("status")).toHaveText("Đã thêm combo vào giỏ.");
  await page.goto("/gio-hang");
  await expect(page.locator("main li").filter({ has: page.locator("input[type=checkbox]") })).toHaveCount(bundle!.items.length);
});

test("yêu thích của khách vãng lai: lưu trên trình duyệt, xem ở /yeu-thich, bỏ ra", async ({ page }) => {
  const { data } = (await (await fetch(`${API}/products?per_page=1`)).json()) as { data: { slug: string; name: string }[] };
  const product = data[0]!;
  await page.goto(`/san-pham/${product.slug}`);
  await page.getByRole("button", { name: "♡ Yêu thích" }).click();
  await expect(page.getByRole("button", { name: "♥ Đã yêu thích" })).toBeVisible();

  await page.goto("/yeu-thich");
  await expect(page.getByText(product.name).first()).toBeVisible();
  await page.getByRole("button", { name: "Bỏ khỏi yêu thích" }).first().click();
  await expect(page.getByText("Chưa có sản phẩm yêu thích.")).toBeVisible();
});

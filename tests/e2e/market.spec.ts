/**
 * "Giao đến", set, mega-menu, tiêu đề chân trang, báo hàng về. Mỗi ca tự bỏ qua khi cửa hàng chưa bật phần tương ứng.
 */
import { expect, test, type Page } from "@playwright/test";

const API = `${process.env.VANISHOP_URL ?? "http://vanishop.test"}/api/storefront/v1`;
const get = async <T>(path: string): Promise<T> => (await (await fetch(`${API}${path}`)).json()) as T;

type Option = { country: string; label: string; currency: string; market: string };
type Variant = { id: number; sku: string; is_active: boolean; availability: string; price: unknown; components: { name: string }[] };
type Product = { id: number; slug: string; name: string; variants: Variant[] };

const store = async () =>
  (await get<{ data: { market: { current: string; options: Option[] }; plugins: Record<string, unknown> } }>("/store")).data;

async function findSku(match: (variant: Variant) => boolean): Promise<{ slug: string; variant: Variant } | null> {
  const list = await get<{ data: { slug: string }[] }>("/products?per_page=48");
  for (const card of list.data) {
    const { data } = await get<{ data: Product }>(`/products/${card.slug}`);
    const variant = data.variants.find((v) => v.is_active && match(v));
    if (variant) return { slug: card.slug, variant };
  }
  return null;
}

const open = (page: Page, sku: { slug: string; variant: Variant }) =>
  page.goto(`/san-pham/${sku.slug}?sku=${encodeURIComponent(sku.variant.sku)}`);

async function abroad(): Promise<Option | undefined> {
  const { market } = await store();
  const home = market.options.find((option) => option.market === market.current);
  return market.options.find((option) => option.currency !== home?.currency);
}

test("đổi Giao đến: giá, giỏ và thanh toán theo tiền tệ mới; checkout đổi lại được về trong nước", async ({ page }) => {
  const target = await abroad();
  test.skip(!target, "cửa hàng chỉ có một thị trường");
  const set = await findSku((v) => v.components.length > 0 && v.availability === "in_stock");
  test.skip(!set, "cần một set còn hàng");

  await open(page, set!);
  await expect(page.locator("[data-set-contents]")).toContainText(set!.variant.components[0]!.name);
  await page.getByRole("button", { name: "Thêm vào giỏ" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Đã thêm vào giỏ" })).toBeVisible();

  const reload = page.waitForEvent("load");
  await page.getByLabel("Giao đến").selectOption(target!.country);
  await reload;
  await expect(page.getByLabel("Giao đến")).toHaveValue(target!.country);
  await expect(page.locator("main")).toContainText("$");

  await page.goto("/gio-hang");
  await expect(page.locator("main")).toContainText("$");
  await expect(page.locator("main")).not.toContainText("₫");
  await expect(page.locator("[data-line-components]")).toContainText(set!.variant.components[0]!.name);

  await page.goto("/thanh-toan");
  await expect(page.getByLabel("Quốc gia")).toHaveValue(target!.country);
  await expect(page.getByLabel("Thành phố", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Tỉnh/Thành phố")).toHaveCount(0);
  await expect(page.locator("[data-import-duties]")).toBeVisible();

  await page.getByLabel("Quốc gia").selectOption("VN");
  await expect(page.getByLabel("Tỉnh/Thành phố")).toBeVisible();
  await expect(page.locator("[data-total]")).toContainText("₫");
  await expect(page.locator("[data-import-duties]")).toHaveCount(0);
});

test("lọc giá gõ theo đơn vị chính, URL theo đơn vị nhỏ nhất", async ({ page }) => {
  const target = await abroad();
  test.skip(!target, "cửa hàng chỉ có một thị trường");
  await page.context().addCookies([{ name: "vani_ship_to", value: target!.country, url: test.info().project.use.baseURL! }]);
  await page.goto("/tim-kiem");
  await page.getByLabel("Giá đến").fill("40.5");
  await page.getByRole("button", { name: "OK" }).click();
  await expect(page).toHaveURL(/price_max=4050/);
  await expect(page.getByLabel("Giá đến")).toHaveValue("40.5");
});

test("mega-menu mở khi rê chuột, có banner; cột chân trang có tiêu đề", async ({ page }) => {
  const menu = await get<{ data: { label: string; display?: string; banners?: unknown[] }[] }>("/menus/header");
  const mega = menu.data.find((item) => item.display === "mega" && item.banners?.length);
  test.skip(!mega, "menu chưa có mega-menu kèm banner");
  await page.goto("/");
  const item = page
    .locator("header li")
    .filter({ has: page.locator("[data-mega-menu]"), hasText: mega!.label })
    .first();
  const panel = item.locator("[data-mega-menu]");
  await expect(panel).toBeHidden();
  await item.getByText(mega!.label, { exact: true }).first().hover();
  await expect(panel).toBeVisible();
  await expect(panel.locator("img").first()).toBeVisible();

  const { meta } = await get<{ meta: { title?: string } }>("/menus/footer_1");
  if (meta.title) await expect(page.locator("footer")).toContainText(meta.title);
});

test("báo khi có hàng: form chỉ hiện ở SKU hết hàng; trang huỷ hỏi lại trước khi huỷ", async ({ page }) => {
  test.skip(!(await store()).plugins["vani.back-in-stock"], "plugin tắt");
  const available = await findSku((v) => v.availability === "in_stock" && v.price !== null);
  const soldOut = await findSku((v) => v.availability === "out_of_stock");
  const form = page.locator('[data-plugin="vani.back-in-stock"]');
  await open(page, available!);
  await expect(page.getByRole("button", { name: "Thêm vào giỏ" })).toBeVisible();
  await expect(form).toHaveCount(0);

  await open(page, soldOut!);
  await expect(form).toBeVisible();
  if (process.env.VANISHOP_CONTRACT_WRITE === "1") {
    await form.getByLabel("Email").fill(`e2e-${Date.now()}@example.test`);
    await form.getByRole("button", { name: "Báo tôi khi có hàng" }).click();
    await expect(form.getByRole("status")).toContainText("Chúng tôi sẽ báo bạn");
  }

  await page.goto("/huy-bao-co-hang?token=sai");
  await page.getByRole("button", { name: "Huỷ nhận tin" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Link huỷ không đúng" })).toBeVisible();
});

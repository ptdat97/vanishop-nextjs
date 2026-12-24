/**
 * Trang tiếng Anh `/en/…`: đường dẫn, chữ giao diện, đổi ngôn ngữ, hreflang, luồng mua. Bỏ qua khi cửa hàng không bật `en`.
 */
import { expect, test, type Page } from "@playwright/test";

const API = `${process.env.VANISHOP_URL ?? "http://vanishop.test"}/api/storefront/v1`;
const get = async <T>(path: string, locale = "vi"): Promise<T> =>
  (await (await fetch(`${API}${path}`, { headers: { "X-Vani-Locale": locale } })).json()) as T;

type Store = { locale: { default: string; supported: { code: string }[] }; plugins: Record<string, unknown> };
type Card = { slug: string; in_stock: boolean; price_hidden: boolean; locales?: string[] };
type Product = {
  slug: string;
  slugs: Record<string, string>;
  locales?: string[];
  variants: { sku: string; is_active: boolean; availability: string; price: unknown }[];
};

const VIETNAMESE = /[À-ÖØ-öø-ỹ]/;

test.beforeAll(async () => {
  const { data } = await get<{ data: Store }>("/store");
  test.skip(!data.locale.supported.some(({ code }) => code === "en"), "cửa hàng không bật tiếng Anh");
});

async function products(): Promise<Product[]> {
  const { data } = await get<{ data: Card[] }>("/products?per_page=12", "en");
  return Promise.all(data.map(async ({ slug }) => (await get<{ data: Product }>(`/products/${slug}`, "en")).data));
}

/** SKU còn hàng ở thị trường mặc định của tiếng Anh. */
async function addToCart(page: Page): Promise<void> {
  const product = (await products()).find((p) => p.variants.some((v) => v.is_active && v.availability === "in_stock" && v.price));
  const variant = product?.variants.find((v) => v.is_active && v.availability === "in_stock" && v.price);
  test.skip(!product || !variant, "cần một SKU còn hàng ở tiếng Anh");
  await page.goto(`/en/products/${product!.slug}?sku=${encodeURIComponent(variant!.sku)}`);
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Added to cart." })).toBeVisible();
}

test("đường dẫn tiếng Anh như Blade; đường dẫn lạ → 404", async ({ request }) => {
  for (const path of [
    "/en",
    "/en/categories",
    "/en/collections",
    "/en/brands",
    "/en/search?q=a",
    "/en/cart",
    "/en/track-order",
    "/en/account/login",
  ]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  for (const path of ["/en/san-pham/x", "/en/gio-hang", "/en/khong-co"]) expect((await request.get(path)).status(), path).toBe(404);
  const account = await request.get("/en/account", { maxRedirects: 0 });
  expect(account.headers().location).toMatch(/^\/en\/account\/login\?/);
});

test("chữ giao diện tiếng Anh, link giữ tiền tố /en", async ({ page }) => {
  for (const path of ["/en/cart", "/en/track-order", "/en/account/login", "/en/account/register", "/en/account/forgot-password"]) {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    expect(await page.locator("main").innerText(), path).not.toMatch(VIETNAMESE);
  }
  const hrefs = await page
    .locator("header a[href^='/'], main a[href^='/']")
    .evaluateAll((links) => links.map((a) => a.getAttribute("href")!));
  expect(hrefs.length).toBeGreaterThan(0);
  expect(hrefs.filter((href) => !/^\/en(\/|$|\?)/.test(href))).toEqual([]);
});

test("đổi ngôn ngữ giữ trang và query; slug riêng theo ngôn ngữ", async ({ page }) => {
  await page.goto("/danh-muc?x=1");
  const switcher = page.locator("footer [data-language-switcher]");
  // Thanh đồng ý cookie (khi cửa hàng bật đo lường) nằm đè lên chân trang.
  const consent = page.locator("[data-vani-consent-deny]");
  await page.waitForLoadState("networkidle");
  if (await consent.isVisible()) await consent.click();
  await switcher.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/categories\?x=1$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Categories");

  const product = (await products()).find((p) => p.slugs.vi !== p.slugs.en);
  test.skip(!product, "cần một sản phẩm có slug tiếng Anh riêng");
  // Slug gốc mở ở tiếng Anh → về slug tiếng Anh, giữ query.
  await page.goto(`/en/products/${product!.slugs.vi}?a=1`);
  await expect(page).toHaveURL(new RegExp(`/en/products/${product!.slugs.en}\\?a=1$`));
  await switcher.locator('a[lang="vi"]').click();
  await expect(page).toHaveURL(new RegExp(`/san-pham/${product!.slugs.vi}\\?a=1$`));
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
});

test("canonical và hreflang: đã dịch thì đủ cặp, chưa dịch thì noindex", async ({ page }) => {
  const all = await products();
  const translated = all.find((p) => p.locales?.includes("en"));
  const untranslated = all.find((p) => p.locales && !p.locales.includes("en"));
  const canonical = page.locator('link[rel="canonical"]');
  const alternates = page.locator('link[rel="alternate"][hreflang]');
  if (translated) {
    await page.goto(`/en/products/${translated.slugs.en}`);
    await expect(canonical).toHaveAttribute("href", new RegExp(`/en/products/${translated.slugs.en}$`));
    await expect(alternates).toHaveCount(3);
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute("href", new RegExp(`/san-pham/${translated.slugs.vi}$`));
  }
  if (untranslated) {
    await page.goto(`/en/products/${untranslated.slug}`);
    await expect(canonical).toHaveAttribute("href", new RegExp(`/san-pham/${untranslated.slugs.vi}$`));
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(alternates).toHaveCount(0);
  }
  expect(translated ?? untranslated).toBeTruthy();
});

test("bài viết, chuyên mục, trang nội dung, lookbook: hreflang và đổi ngôn ngữ về đúng trang (G53)", async ({ page }) => {
  type Item = { slug: string; slugs: Record<string, string>; locales: string[] };
  const one = async (path: string) => (await get<{ data: Item }>(path, "en")).data;
  const [post] = (await get<{ data: Item[] }>("/x/vani-cms/posts", "en")).data;
  const [category] = (await get<{ data: Item[] }>("/x/vani-cms/categories", "en")).data;
  const [book] = (await get<{ data: Item[] }>("/x/vani-lookbook/lookbooks", "en")).data;
  const items: [string, string, Item][] = [
    ["/tin-tuc", "/en/news", await one(`/x/vani-cms/posts/${post!.slug}`)],
    ["/tin-tuc", "/en/news", category!],
    ["/trang", "/en/pages", await one("/x/vani-cms/pages/gioi-thieu")],
    ["/lookbook", "/en/lookbook", await one(`/x/vani-lookbook/lookbooks/${book!.slug}`)],
  ];
  const canonical = page.locator('link[rel="canonical"]');
  const alternates = page.locator('link[rel="alternate"][hreflang]');
  for (const [vi, en, { slugs, locales }] of items) {
    const translated = locales.includes("en");
    await page.goto(`${en}/${slugs.vi}`);
    await expect(page).toHaveURL(new RegExp(`${en}/${slugs.en}$`));
    await expect(canonical).toHaveAttribute("href", new RegExp(translated ? `${en}/${slugs.en}$` : `${vi}/${slugs.vi}$`));
    await expect(alternates).toHaveCount(translated ? 3 : 0);
    if (!translated) await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator('footer [data-language-switcher] a[lang="vi"]')).toHaveAttribute("href", new RegExp(`${vi}/${slugs.vi}$`));
    await page.goto(`${vi}/${slugs.vi}`);
    await expect(page.locator('footer [data-language-switcher] a[lang="en"]')).toHaveAttribute("href", new RegExp(`${en}/${slugs.en}$`));
  }
});

test("mua hàng: giỏ → thanh toán giữ tiếng Anh", async ({ page }) => {
  await addToCart(page);
  await page.goto("/en/cart");
  await expect(page.getByRole("heading", { name: "Cart", level: 1 })).toBeVisible();
  await page.getByRole("link", { name: "Checkout" }).click();
  await expect(page).toHaveURL(/\/en\/checkout$/);
  await expect(page.getByRole("button", { name: "Place order" })).toBeVisible();
  await expect(page.locator("footer")).toHaveCount(0);
});

test.describe(() => {
  test.skip(process.env.VANISHOP_CONTRACT_WRITE !== "1", "ghi dữ liệu thật: đặt VANISHOP_CONTRACT_WRITE=1");

  test("đăng ký, thêm địa chỉ, đăng xuất, đăng nhập lại: mọi chuyển hướng ở /en", async ({ page }) => {
    const { data } = await get<{ data: { market?: unknown } }>("/store", "en");
    expect(data).toBeTruthy();
    const stamp = Date.now().toString();
    const email = `en-${stamp}@example.com`;
    await page.goto("/en/account/register");
    await page.getByLabel("Full name").fill("English E2E");
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Phone number").fill(`09${stamp.slice(-8)}`);
    await page.getByLabel("Password", { exact: true }).fill("Matkhau-9x!");
    await page.getByLabel("Confirm password").fill("Matkhau-9x!");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/en\/account$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hello, English E2E");

    for (const path of ["", "/orders", "/profile", "/addresses", "/addresses/new", "/delete"]) {
      await page.goto(`/en/account${path}`);
      expect(await page.locator("main").innerText(), path).not.toMatch(VIETNAMESE);
    }

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/en$/);
    await page.goto("/en/account/orders");
    await expect(page).toHaveURL(/\/en\/account\/login\?/);
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Password", { exact: true }).fill("Matkhau-9x!");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/\/en\/account\/orders$/);
  });

  test("đặt đơn COD giao Việt Nam bằng tiếng Anh, tra cứu rồi huỷ", async ({ page }) => {
    await page.goto("/en");
    const shipTo = page.locator("footer").getByLabel("Ship to");
    if (await shipTo.count()) {
      await shipTo.selectOption("VN");
      await expect(shipTo).toHaveValue("VN");
      await page.waitForLoadState("networkidle");
    }
    await addToCart(page);
    await page.goto("/en/checkout");
    const phone = `09${Date.now().toString().slice(-8)}`;
    await page.getByLabel("Full name").fill("English E2E");
    await page.getByLabel("Phone number").fill(phone);
    await page.getByLabel("Province/City").selectOption({ index: 1 });
    const ward = page.getByLabel("Ward");
    await expect(ward).toBeEnabled();
    await ward.selectOption({ index: 1 });
    await page.getByLabel("Street address").fill("1 E2E Street");
    await page.locator('input[name="shipping_method"]').first().check();
    await page.locator('input[name="payment_method"][value="cod"]').check();
    await expect(page.locator("[data-total]")).not.toHaveText("");
    await page.getByRole("button", { name: "Place order" }).click();

    await expect(page).toHaveURL(/\/en\/orders\/[0-9A-Z]{26}\?moi=1$/);
    await expect(page.getByRole("status").filter({ hasText: "Order placed." })).toBeVisible();
    const number = (await page.getByRole("heading", { level: 1 }).innerText()).replace("Order ", "");
    const orderUrl = page.url();

    await page.goto("/en/track-order");
    await page.getByLabel("Order number").fill(number);
    await page.getByLabel("Phone number used for the order").fill(phone);
    await page.getByRole("button", { name: "Look up" }).click();
    await expect(page.getByRole("heading", { level: 2, name: `Order ${number}` })).toBeVisible();

    await page.goto(orderUrl);
    await page.getByLabel("Reason").selectOption("changed_mind");
    await page.getByRole("button", { name: "Cancel order" }).click();
    await expect(page.getByRole("button", { name: "Cancel order" })).toHaveCount(0);
  });
});

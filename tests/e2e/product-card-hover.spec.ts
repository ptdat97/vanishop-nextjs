import { devices, expect, test } from "@playwright/test";

type Card = {
  slug: string;
  brand: { slug: string } | null;
  hover_image?: { url: string };
};

test("second product photo appears on desktop hover and stays hidden on touch", async ({ page, browser, baseURL }) => {
  const api = process.env.VANISHOP_URL ?? "http://vanishop.test";
  const response = await fetch(`${api}/api/storefront/v1/products?per_page=24`);
  expect(response.ok).toBe(true);
  const { data } = (await response.json()) as { data: Card[] };
  const product = data.find((card) => card.hover_image && card.brand);
  test.skip(!product, "Seed a branded product with two gallery images.");
  if (!product?.brand) return;

  const path = `/thuong-hieu/${product.brand.slug}`;
  const selector = `[data-vani-product="${product.slug}"]`;
  await page.goto(path);
  const card = page.locator(selector);
  const hoverPhoto = card.locator("[data-vani-card-hover]");
  await expect(hoverPhoto).toHaveCSS("opacity", "0");
  await card.hover();
  await expect(hoverPhoto).toHaveCSS("opacity", "1");
  await expect(hoverPhoto.locator("img")).toHaveCSS("transform", "matrix(1.035, 0, 0, 1.035, 0, 0)");
  await expect.poll(() => hoverPhoto.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(1);
  await page.mouse.move(0, 0);
  await expect(hoverPhoto).toHaveCSS("opacity", "0");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await card.hover();
  await expect(hoverPhoto).toHaveCSS("opacity", "1");
  await expect(hoverPhoto.locator("img")).toHaveCSS("transform", "none");

  const mobile = await browser.newContext({ ...devices["iPhone 13"], baseURL });
  try {
    const touchPage = await mobile.newPage();
    await touchPage.goto(path);
    const touchPhoto = touchPage.locator(selector).locator("[data-vani-card-hover]");
    await expect(touchPhoto).toBeAttached();
    await expect(touchPhoto).toHaveCSS("display", "none");
    expect(await touchPhoto.locator("img").evaluate((img: HTMLImageElement) => img.currentSrc.startsWith("http"))).toBe(false);
  } finally {
    await mobile.close();
  }
});

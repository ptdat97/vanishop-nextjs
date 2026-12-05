/**
 * Đo lường (G41): `tracking.js` của plugin (cùng script với Blade) nhận sự kiện do VaniShop dựng qua
 * `window.vaniTrackingQueue`; chưa đồng ý cookie thì chưa gửi. Chỉ chạy khi cửa hàng đã cấu hình mã đo lường; chặn mọi
 * request tới nền tảng quảng cáo.
 */
import { expect, test } from "@playwright/test";

const API = `${process.env.VANISHOP_URL ?? "http://vanishop.test"}/api/storefront/v1`;

test("sự kiện view_item chờ đồng ý cookie, đồng ý thì gửi vào dataLayer", async ({ page, context }) => {
  const { data } = (await (await fetch(`${API}/x/vani-tracking-pixels/config`)).json()) as {
    data: { config: { ga4: string | null; gtm: string | null; consent: string } | null };
  };
  test.skip(
    !data.config || data.config.consent !== "banner" || !(data.config.ga4 || data.config.gtm),
    "chưa cấu hình GA4/GTM với thanh đồng ý",
  );
  await context.route(/googletagmanager\.com|facebook\.net/, (route) => route.abort());
  const products = (await (await fetch(`${API}/products?per_page=1`)).json()) as { data: { slug: string }[] };

  await page.goto(`/san-pham/${products.data[0]!.slug}`);
  const banner = page.locator("[data-vani-consent]");
  await expect(banner).toBeVisible();
  const events = () =>
    page.evaluate(() =>
      ((window as unknown as { dataLayer?: unknown[] }).dataLayer ?? []).flatMap((entry) => {
        const args = entry as { 0?: unknown; 1?: unknown; event?: unknown };
        return [args.event, args[0] === "event" ? args[1] : undefined].filter((name) => typeof name === "string");
      }),
    );
  expect(await events()).not.toContain("view_item");

  await banner.getByRole("button", { name: "Đồng ý" }).click();
  await expect(banner).toBeHidden();
  await expect.poll(events).toContain("view_item");
});

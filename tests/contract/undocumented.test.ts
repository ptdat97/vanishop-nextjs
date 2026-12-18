/**
 * Response không có trường mà schema không mô tả (G17, đóng ở Core 0.5.155). Gọi các GET công khai với dữ liệu demo thật.
 */
import { contract } from "lib/vanishop/contract";
import { describe, expect, it } from "vitest";
import { raw } from "../support/raw";

async function survey(): Promise<Record<string, string[]>> {
  const paths = [
    "/store",
    "/menus/header",
    "/pages/home",
    "/categories",
    "/brands",
    "/products?per_page=60",
    "/search/suggestions?q=dam",
    "/address/provinces",
    "/collections",
    "/x/vani-cms/posts",
    "/x/vani-cms/categories",
    "/x/vani-cms/pages/gioi-thieu",
    "/x/vani-lookbook/lookbooks",
    "/x/vani-bundles/bundles",
    "/x/vani-pricing-campaign/campaigns",
    "/x/vani-tracking-pixels/config",
  ];
  const { body: categories } = await raw("/categories");
  const { body: brands } = await raw("/brands");
  const { body: products } = await raw("/products?per_page=60");
  for (const c of (categories as { data: { slug: string }[] }).data.slice(0, 3)) paths.push(`/categories/${c.slug}`);
  for (const b of (brands as { data: { slug: string }[] }).data.slice(0, 2)) paths.push(`/brands/${b.slug}`);
  for (const p of (products as { data: { slug: string }[] }).data) paths.push(`/products/${p.slug}`);
  const { body: posts } = await raw("/x/vani-cms/posts");
  for (const post of (posts as { data: { slug: string }[] }).data) paths.push(`/x/vani-cms/posts/${post.slug}`);
  const { body: lookbooks } = await raw("/x/vani-lookbook/lookbooks");
  for (const item of (lookbooks as { data: { slug: string }[] }).data) paths.push(`/x/vani-lookbook/lookbooks/${item.slug}`);
  const { body: home } = await raw("/menus/header");
  for (const item of (home as { data: { url: string | null }[] }).data) {
    const match = item.url && /\/bo-suu-tap\/([^/?#]+)/.exec(item.url);
    if (match) paths.push(`/collections/${match[1]}`);
  }

  const found: Record<string, Set<string>> = {};
  for (const path of paths) {
    const { response, body } = await raw(path);
    const result = contract().validate("GET", `/api/storefront/v1${path.split("?")[0]}`, response.status, body);
    if (result.status === "valid" && result.undocumented)
      for (const field of result.undocumented) (found[result.operation] ??= new Set()).add(field);
  }
  return Object.fromEntries(
    Object.entries(found)
      .filter(([, set]) => set.size)
      .map(([op, set]) => [op, [...set].sort()]),
  );
}

describe("trường không có trong schema", () => {
  it("G17 (đóng ở Core 0.5.155): mọi trường của response GET công khai đều được schema mô tả", async () => {
    const found = await survey();
    if (Object.keys(found).length) console.info("[G17]", JSON.stringify(found, null, 2));
    expect(found).toEqual({});
  });
});

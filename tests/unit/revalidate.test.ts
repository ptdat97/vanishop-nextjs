import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "../../app/api/internal/revalidate/route";
import { storefrontCache, storefrontCacheTags } from "../../lib/vanishop/cache-tags";
import { revalidateTag } from "next/cache";

vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));
const secret = "k".repeat(32);

function message(body: string, timestamp = Math.floor(Date.now() / 1000), sent = body) {
  return new Request("https://shop.example.test/api/internal/revalidate", {
    method: "POST",
    headers: {
      "X-Vani-Timestamp": String(timestamp),
      "X-Vani-Signature": createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex"),
    },
    body: sent,
  });
}

beforeEach(() => vi.stubEnv("VANISHOP_REVALIDATE_SECRET", secret));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("Storefront cache webhook", () => {
  it("accepts a signed batch and refreshes only the affected resource groups", async () => {
    expect((await POST(message(JSON.stringify({ tags: ["menu:footer", "builder:home", "vani.cms:page:1", "storefront:sitemap"] })))).status).toBe(204);
    expect(vi.mocked(revalidateTag).mock.calls.map(([tag]) => tag).sort()).toEqual(["categories", "cms", "home", "menus", "products", "sitemap"]);
    expect(revalidateTag).toHaveBeenCalledWith("sitemap", { expire: 0 });
  });

  it("rejects changed payloads, expired signatures and invalid or oversize bodies", async () => {
    expect((await POST(message('{"tags":["home"]}', undefined, '{"tags":["*"]}'))).status).toBe(401);
    expect((await POST(message('{"tags":["home"]}', Math.floor(Date.now() / 1000) - 360))).status).toBe(401);
    expect((await POST(message('{"tags":[]}'))).status).toBe(400);
    expect((await POST(message("a".repeat(33 * 1024)))).status).toBe(413);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("refreshes the homepage and menus independently and supports custom plugin tags", async () => {
    expect(storefrontCacheTags(["builder:home"])).toEqual(["home"]);
    expect(storefrontCacheTags(["menu:footer"])).toEqual(["menus"]);
    expect((await POST(message('{"tags":["custom.editorial:story:*"]}'))).status).toBe(204);
    expect(revalidateTag).toHaveBeenCalledExactlyOnceWith(storefrontCache, { expire: 0 });
  });

  it("supports clearing the shared public cache and catalog changes without slug lookup", async () => {
    expect(storefrontCacheTags(["product:*", "collection:*"])).toEqual(expect.arrayContaining(["products", "collections", "home"]));
    expect(storefrontCacheTags(["*", "menu:header"])).toEqual([storefrontCache]);
    expect((await POST(message('{"tags":["*"]}'))).status).toBe(204);
    expect(revalidateTag).toHaveBeenCalledWith(storefrontCache, { expire: 0 });
  });
});

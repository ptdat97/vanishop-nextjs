import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const LOCALE = "x-middleware-request-x-vs-locale";
const REWRITE = "x-middleware-rewrite";

/** Nạp lại `proxy.ts` mỗi ca: danh sách ngôn ngữ được nhớ trong tiến trình. */
async function run(path: string, headers: Record<string, string> = {}) {
  vi.resetModules();
  const { proxy } = await import("../../proxy");
  return (await proxy(new NextRequest(`http://shop.test${path}`, { headers }))).headers;
}

const supported = (...codes: string[]) =>
  vi.fn(async () => Response.json({ data: { locale: { supported: codes.map((code) => ({ code, label: code })) } } }));

describe("proxy ngôn ngữ", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    vi.stubEnv("VANISHOP_URL", "http://vanishop.test");
  });

  it("/en → trang nội bộ, giữ query, kèm header ngôn ngữ", async () => {
    vi.stubGlobal("fetch", supported("vi", "en"));
    const headers = await run("/en/products/silk-dress?sku=S-1");
    expect(headers.get(REWRITE)).toBe("http://shop.test/san-pham/silk-dress?sku=S-1");
    expect(headers.get(LOCALE)).toBe("en");
    expect((await run("/en/api/cart")).get(REWRITE)).toBe("http://shop.test/api/cart");
  });

  it("header ngôn ngữ do trình duyệt gửi bị ghi đè; trang mặc định không hỏi VaniShop", async () => {
    const fetch = supported("vi", "en");
    vi.stubGlobal("fetch", fetch);
    const headers = await run("/gio-hang", { "x-vs-locale": "en" });
    expect(headers.get(LOCALE)).toBe("vi");
    expect(headers.get(REWRITE)).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("đường dẫn lạ hoặc ngôn ngữ đang tắt → 404", async () => {
    vi.stubGlobal("fetch", supported("vi", "en"));
    expect((await run("/en/san-pham/x")).get(REWRITE)).toBe("http://shop.test/_not-found");
    vi.stubGlobal("fetch", supported("vi"));
    const off = await run("/en/cart");
    expect(off.get(REWRITE)).toBe("http://shop.test/_not-found");
    expect(off.get(LOCALE)).toBe("vi");
  });
});

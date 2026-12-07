import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clientOf, storefrontApi } from "../../lib/vanishop/client";
import { vanishopOrigin } from "../../lib/vanishop/config";

const key = "a".repeat(64);
const keyHeader = "X-Vani-Storefront-Key";

describe("VaniShop server credentials", () => {
  beforeEach(() => {
    vi.stubEnv("VANISHOP_URL", "https://api.example.test");
    vi.stubEnv("VANISHOP_STOREFRONT_KEY", key);
    vi.stubEnv("VANISHOP_CONTRACT_CHECK", "off");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("sends the key on server reads and disables redirects", async () => {
    const fetch = vi.fn(async (_request: Request) => Response.json({ data: {} }));
    vi.stubGlobal("fetch", fetch);

    await storefrontApi().GET("/store");
    const request = fetch.mock.calls[0]?.[0];
    expect(request?.headers.get(keyHeader)).toBe(key);
    expect(request?.redirect).toBe("error");
  });

  it("does not send a key for visitors with no IP, token requests, or writes", async () => {
    const fetch = vi.fn(async (_request: Request) => Response.json({ data: {} }));
    vi.stubGlobal("fetch", fetch);
    await storefrontApi({ client: clientOf(new Headers()) }).GET("/store", { headers: { [keyHeader]: key } });
    await storefrontApi({ customerToken: "test-token" }).GET("/store");
    await storefrontApi().POST("/products/views", { body: { product_id: 1 } });

    expect(fetch.mock.calls.map(([request]) => request.headers.has(keyHeader))).toEqual([false, false, false]);
  });

  it("accepts only a single valid IP from the configured ingress header", () => {
    vi.stubEnv("VANISHOP_TRUSTED_CLIENT_IP_HEADER", "x-verified-client-ip");
    const headers = new Headers({ "x-forwarded-for": "192.0.2.1", "x-real-ip": "192.0.2.2" });
    expect(clientOf(headers).ip).toBeNull();
    headers.set("x-verified-client-ip", "192.0.2.3, 192.0.2.4");
    expect(clientOf(headers).ip).toBeNull();
    headers.set("x-verified-client-ip", "2001:db8::1");
    expect(clientOf(headers).ip).toBe("2001:db8::1");
  });

  it("rejects HTTP origins in production and URLs with credentials", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VANISHOP_URL", "http://api.example.test");
    expect(vanishopOrigin).toThrow("HTTPS");
    vi.stubEnv("VANISHOP_URL", "https://user:password@api.example.test");
    expect(vanishopOrigin).toThrow("origin");
  });
});

import "server-only";

import { cached } from "./client";
import { STOREFRONT_API_PREFIX, vanishopOrigin } from "./config";

export async function storefrontSeoDocument(name: "robots" | "sitemap", page?: string): Promise<Response> {
  const url = new URL(STOREFRONT_API_PREFIX + "/" + name, vanishopOrigin());
  if (name === "sitemap") {
    url.searchParams.set("default_locale_only", "1");
    if (page) url.searchParams.set("page", page);
  }
  const contentType = name === "robots" ? "text/plain" : "application/xml";
  try {
    const upstream = await cached([name], 60)(new Request(url, { redirect: "error", headers: { Accept: contentType } }));
    if (upstream.status === 404) return new Response(null, { status: 404 });
    if (upstream.ok && upstream.headers.get("Content-Type")?.startsWith(contentType)) {
      return new Response(upstream.body, {
        headers: { "Content-Type": contentType + "; charset=UTF-8", "Cache-Control": "public, max-age=0, must-revalidate" },
      });
    }
  } catch {
    // A temporarily unavailable origin must not publish an empty sitemap or robots policy.
  }

  return new Response(null, { status: 502 });
}

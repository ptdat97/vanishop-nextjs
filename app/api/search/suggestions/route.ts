import { clientOf } from "lib/vanishop/client";
import { getSuggestions } from "lib/vanishop/catalog";
import { VaniApiError } from "lib/vanishop/errors";
import { toStorefrontHref } from "lib/vanishop/links";
import { NextResponse } from "next/server";

/** BFF cho gợi ý tìm kiếm. Link trả về là đường dẫn của storefront (API trả URL tuyệt đối trên origin của Next — G36). */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json({ data: { products: [], categories: [], brands: [] } });
  try {
    const data = await getSuggestions(q.slice(0, 100), clientOf(request.headers));
    const href = (url: string) => toStorefrontHref(url) ?? "/";
    return NextResponse.json({
      data: {
        products: data.products.map((p) => ({ name: p.name ?? p.slug, image_url: p.image_url ?? null, href: href(p.url) })),
        categories: data.categories.map((c) => ({ name: c.name ?? c.slug, href: href(c.url) })),
        brands: data.brands.map((b) => ({ name: b.name, href: href(b.url) })),
      },
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    const status = error instanceof VaniApiError ? error.status : 502;
    return NextResponse.json({ data: { products: [], categories: [], brands: [] } }, { status: status === 429 ? 429 : 200 });
  }
}

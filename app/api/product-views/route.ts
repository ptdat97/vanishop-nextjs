import { randomBytes } from "node:crypto";
import { clientOf, storefrontApi } from "lib/vanishop/client";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const VIEWER_COOKIE = "vs_viewer";

/**
 * BFF cho beacon lượt xem. VaniShop lọc trùng theo IP + trình duyệt của khách (chuyển qua `X-Forwarded-For`,
 * `User-Agent`). GAP-G18: `viewer_id` chỉ được dùng khi có phiên web cùng nguồn nên từ BFF bị bỏ qua; vẫn gửi
 * (cookie httpOnly của storefront) để dùng được ngay khi Core nhận nó từ proxy tin cậy.
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const productId = Number(form?.get("product_id"));
  if (!Number.isInteger(productId) || productId < 1) return new NextResponse(null, { status: 422 });

  const jar = await cookies();
  let viewer = jar.get(VIEWER_COOKIE)?.value;
  if (!viewer || !/^[a-f0-9]{32}$/.test(viewer)) {
    viewer = randomBytes(16).toString("hex");
    jar.set(VIEWER_COOKIE, viewer, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  }

  const { response } = await storefrontApi({ client: clientOf(request.headers) }).POST("/products/views", {
    body: { product_id: productId, viewer_id: viewer },
    bodySerializer(body) {
      const data = new FormData();
      for (const [key, value] of Object.entries(body ?? {})) data.set(key, String(value));
      return data;
    },
  });
  return new NextResponse(null, { status: response.status === 429 ? 429 : 204 });
}

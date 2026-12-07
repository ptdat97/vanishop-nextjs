import { createHmac, timingSafeEqual } from "node:crypto";
import { storefrontCacheTags } from "lib/vanishop/cache-tags";
import { revalidateTag } from "next/cache";

const maxBody = 32 * 1024;
const maxAgeSeconds = 300;

export async function POST(request: Request) {
  const key = process.env.VANISHOP_REVALIDATE_SECRET;
  if (!key || key.length < 32) return new Response(null, { status: 404 });

  const timestamp = request.headers.get("x-vani-timestamp") ?? "";
  const signature = request.headers.get("x-vani-signature") ?? "";
  if (!/^\d{10}$/.test(timestamp) || Math.abs(Date.now() / 1000 - Number(timestamp)) > maxAgeSeconds || !/^[a-f0-9]{64}$/.test(signature)) {
    return new Response(null, { status: 401 });
  }

  const reader = request.body?.getReader();
  if (!reader) return new Response(null, { status: 400 });
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > maxBody) {
      await reader.cancel();
      return new Response(null, { status: 413 });
    }
    chunks.push(value);
  }
  const body = Buffer.concat(chunks, length);
  const expected = createHmac("sha256", key).update(timestamp + ".").update(body).digest();
  if (!timingSafeEqual(expected, Buffer.from(signature, "hex"))) return new Response(null, { status: 401 });

  let payload: { tags?: unknown } | null;
  try {
    payload = JSON.parse(body.toString("utf8"));
  } catch {
    return new Response(null, { status: 400 });
  }
  const tags = payload?.tags;
  if (!Array.isArray(tags) || tags.length < 1 || tags.length > 100 || tags.some((tag) => typeof tag !== "string" || tag.length < 1 || tag.length > 256)) {
    return new Response(null, { status: 400 });
  }

  for (const tag of storefrontCacheTags(tags)) revalidateTag(tag, { expire: 0 });
  return new Response(null, { status: 204 });
}

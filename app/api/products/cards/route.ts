import { clientOf } from "lib/vanishop/client";
import { listProducts } from "lib/vanishop/catalog";
import { NextResponse } from "next/server";

/** BFF: thẻ sản phẩm theo danh sách id (giữ thứ tự yêu cầu) — dùng cho "Đã xem gần đây". */
export async function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get("ids") ?? "")
    .split(",")
    .map(Number)
    .filter((id) => Number.isInteger(id) && id > 0)
    .slice(0, 24);
  if (ids.length === 0) return NextResponse.json({ data: [] });
  const list = await listProducts({ ids: ids.join(","), per_page: ids.length }, undefined, clientOf(request.headers));
  const byId = new Map(list.data.map((p) => [p.id, p]));
  return NextResponse.json({ data: ids.map((id) => byId.get(id)).filter((p) => p !== undefined) }, { headers: { "Cache-Control": "private, no-store" } });
}

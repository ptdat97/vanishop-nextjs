import { getMemberPrices } from "lib/vanishop/member-prices";
import { NextResponse, type NextRequest } from "next/server";

const ids = (value: string | null): number[] =>
  (value ?? "")
    .split(",")
    .map(Number)
    .filter((id) => Number.isInteger(id) && id > 0);

/**
 * BFF: giá thành viên cho trang đã cache chung (trang sản phẩm, danh sách) — client hỏi sau khi trang hiện, như Blade.
 * `?v=` id biến thể, `?p=` id sản phẩm (phân tách dấu phẩy). Chưa đăng nhập → `data: null`.
 */
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const data = await getMemberPrices(ids(query.get("v")), ids(query.get("p")));
  return NextResponse.json({ data }, { headers: { "Cache-Control": "private, no-store" } });
}

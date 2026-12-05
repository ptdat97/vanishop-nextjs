import { getMe } from "lib/vanishop/account";
import { NextResponse } from "next/server";

/** BFF: header biết khách đã đăng nhập chưa (đọc phía client để trang catalog vẫn cache được). */
export async function GET() {
  const me = await getMe();
  return NextResponse.json({ data: me ? { signed_in: true, name: me.full_name } : { signed_in: false, name: null } }, { headers: { "Cache-Control": "private, no-store" } });
}

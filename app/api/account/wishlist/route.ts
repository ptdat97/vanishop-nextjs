import { wishlistIds } from "lib/vanishop/wishlist";
import { NextResponse } from "next/server";

/** BFF: id sản phẩm trong danh sách yêu thích cho nút tim của trang đã cache chung. Chưa đăng nhập → `ids: null`. */
export async function GET() {
  return NextResponse.json({ ids: await wishlistIds() }, { headers: { "Cache-Control": "private, no-store" } });
}

import { safeBack } from "lib/action-result";
import { completeSocial } from "lib/vanishop/social";
import { NextResponse, type NextRequest } from "next/server";

/** Callback của nhà cung cấp đăng nhập (redirect_uri): hoàn tất qua VaniShop rồi về trang khách định vào. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  try {
    const back = await completeSocial(provider, request.nextUrl.searchParams);
    return NextResponse.redirect(new URL(safeBack(back), request.nextUrl.origin));
  } catch {
    return NextResponse.redirect(new URL("/tai-khoan/dang-nhap?loi-mxh=1", request.nextUrl.origin));
  }
}

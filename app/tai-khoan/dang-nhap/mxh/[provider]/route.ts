import { safeBack } from "lib/action-result";
import { localizeHref, splitLocale } from "lib/i18n/paths";
import { completeSocial, pendingSocialBack } from "lib/vanishop/social";
import { NextResponse, type NextRequest } from "next/server";

/** Callback của nhà cung cấp đăng nhập (redirect_uri): hoàn tất qua VaniShop rồi về trang khách định vào. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  const { locale } = splitLocale((await pendingSocialBack()) ?? "/");
  try {
    const back = await completeSocial(provider, request.nextUrl.searchParams);
    return NextResponse.redirect(new URL(safeBack(back), request.nextUrl.origin));
  } catch {
    return NextResponse.redirect(new URL(localizeHref("/tai-khoan/dang-nhap?loi-mxh=1", locale), request.nextUrl.origin));
  }
}

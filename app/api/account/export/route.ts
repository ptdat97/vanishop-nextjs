import { exportData } from "lib/vanishop/account";
import { customerToken } from "lib/vanishop/session";
import { NextResponse } from "next/server";

/** BFF: tải dữ liệu cá nhân (`GET /me/export`) thành file; token khách không ra trình duyệt. */
export async function GET() {
  if (!(await customerToken())) return NextResponse.json({ error: { code: "customer.unauthenticated" } }, { status: 401 });
  const data = await exportData();
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="du-lieu-ca-nhan.json"`,
      "Cache-Control": "private, no-store",
    },
  });
}

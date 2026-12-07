import { clientOf } from "lib/vanishop/client";
import { getWards } from "lib/vanishop/checkout";
import { NextResponse } from "next/server";

/** BFF: phường/xã của một tỉnh. */
export async function GET(request: Request, { params }: { params: Promise<{ province: string }> }) {
  const { province } = await params;
  if (!/^[0-9A-Za-z_-]{1,16}$/.test(province)) return NextResponse.json({ data: [] }, { status: 404 });
  return NextResponse.json({ data: await getWards(province, clientOf(request.headers)) });
}

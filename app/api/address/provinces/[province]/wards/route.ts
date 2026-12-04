import { getWards } from "lib/vanishop/checkout";
import { NextResponse } from "next/server";

/** BFF: phường/xã của một tỉnh (dữ liệu công khai, cache 1 ngày). */
export async function GET(_request: Request, { params }: { params: Promise<{ province: string }> }) {
  const { province } = await params;
  if (!/^[0-9A-Za-z_-]{1,16}$/.test(province)) return NextResponse.json({ data: [] }, { status: 404 });
  return NextResponse.json({ data: await getWards(province) });
}

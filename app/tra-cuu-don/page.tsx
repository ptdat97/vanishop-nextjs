import { TrackForm } from "components/order/track-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tra cứu đơn hàng", robots: { index: false } };

/** Tra cứu đơn bằng số đơn + SĐT (`GET /orders/track`, cùng URL với Blade). */
export default function TrackPage() {
  return (
    <div className="mx-auto grid max-w-screen-md gap-6 px-4 py-8">
      <h1 className="text-2xl font-semibold">Tra cứu đơn hàng</h1>
      <TrackForm />
    </div>
  );
}

"use client";

import { useT } from "lib/i18n/client";
import { useSearchParams } from "next/navigation";

/**
 * Cổng trả khách về nhưng VaniShop không xác định được giao dịch → trang chủ `?thanh-toan=unknown` (G1, Core 0.5.164).
 * Đọc query phía client để trang chủ vẫn dựng sẵn/cache được.
 */
export function PaymentReturnNotice() {
  const t = useT();
  if (useSearchParams().get("thanh-toan") !== "unknown") return null;
  return (
    <p role="alert" className="mx-auto mt-4 max-w-screen-md rounded bg-red-50 px-4 py-3 text-red-700">
      {t("Không xác định được giao dịch thanh toán. Nếu đã trả tiền, vui lòng tra cứu đơn hoặc liên hệ cửa hàng.")}
    </p>
  );
}

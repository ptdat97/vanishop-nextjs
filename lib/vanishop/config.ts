import "server-only";

/**
 * Cấu hình đọc từ biến môi trường. Chỉ dùng phía server (BFF): trình duyệt không bao giờ gọi thẳng VaniShop.
 */
export type ContractCheck = "off" | "warn" | "strict";

export const STOREFRONT_API_PREFIX = "/api/storefront/v1";

export function vanishopOrigin(): string {
  const url = process.env.VANISHOP_URL;
  if (!url) {
    throw new Error("Thiếu VANISHOP_URL (vd. http://vanishop.test) — xem .env.example");
  }
  if (!URL.canParse(url)) throw new Error("VANISHOP_URL phải là origin HTTP(S) hợp lệ.");
  const origin = new URL(url);
  if (!["http:", "https:"].includes(origin.protocol) || origin.username || origin.password || origin.pathname !== "/" || origin.search || origin.hash) {
    throw new Error("VANISHOP_URL phải là origin HTTP(S) hợp lệ.");
  }
  if (process.env.NODE_ENV === "production" && origin.protocol !== "https:") {
    throw new Error("VANISHOP_URL phải dùng HTTPS trong production.");
  }
  return origin.origin;
}

export { storefrontOrigin } from "./links";

/** Kiểm response theo OpenAPI/JSON Schema lúc chạy: mặc định `strict` khi test, `warn` khi dev, `off` khi production. */
export function contractCheck(): ContractCheck {
  const value = process.env.VANISHOP_CONTRACT_CHECK;
  if (value === "off" || value === "warn" || value === "strict") return value;
  if (process.env.NODE_ENV === "test") return "strict";
  return process.env.NODE_ENV === "production" ? "off" : "warn";
}

/**
 * Khoá storefront tin cậy (`X-Vani-Storefront-Key`, một khoá trong Admin VaniShop — G23, Core 0.5.162):
 * request của chính máy chủ Next (dựng trang, dữ liệu cache chung) dùng hạn mức theo khoá thay vì theo IP máy chủ.
 * Bí mật phía server; không đặt → tính theo IP như cũ.
 */
export function storefrontKey(): string | null {
  return process.env.VANISHOP_STOREFRONT_KEY || null;
}

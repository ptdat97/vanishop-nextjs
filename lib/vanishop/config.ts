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
  return url.replace(/\/+$/, "");
}

/** Origin của chính storefront Next.js (dùng cho metadataBase, link tuyệt đối). */
export function storefrontOrigin(): string {
  return (process.env.STOREFRONT_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

/** Kiểm response theo OpenAPI/JSON Schema lúc chạy: mặc định `strict` khi test, `warn` khi dev, `off` khi production. */
export function contractCheck(): ContractCheck {
  const value = process.env.VANISHOP_CONTRACT_CHECK;
  if (value === "off" || value === "warn" || value === "strict") return value;
  if (process.env.NODE_ENV === "test") return "strict";
  return process.env.NODE_ENV === "production" ? "off" : "warn";
}

import type { NextConfig } from "next";

const vanishop = new URL(process.env.VANISHOP_URL ?? "http://vanishop.test");

const config: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Ảnh do VaniShop phục vụ (media đã xử lý, /cache/media/...).
    remotePatterns: [{ protocol: vanishop.protocol.replace(":", "") as "http" | "https", hostname: vanishop.hostname }],
  },
  // Ảnh đổi/trả gửi qua server action (N4): tối đa 5 ảnh × 5 MB theo VaniShop, cộng phần form.
  experimental: { serverActions: { bodySizeLimit: "26mb" } },
  // Thư mục template/ giữ mã template gốc để port dần (N1–N2), không build.
  outputFileTracingExcludes: { "*": ["template/**"] },
};

export default config;

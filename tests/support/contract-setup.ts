// Test hợp đồng gọi VaniShop thật (L2/L3 trong PLAN §5) và kiểm response ở chế độ strict.
import { existsSync, readFileSync } from "node:fs";

// Khoá storefront của .env.local (Next bỏ .env.local khi NODE_ENV=test): request không thay mặt khách tính rate limit theo
// khoá thay vì IP máy chạy test (G23).
const local = existsSync(".env.local") ? readFileSync(".env.local", "utf8") : "";
process.env.VANISHOP_STOREFRONT_KEY ??= /^VANISHOP_STOREFRONT_KEY=(.+)$/m.exec(local)?.[1]?.trim();
process.env.VANISHOP_URL ??= "http://vanishop.test";
// Origin của Next — VaniShop phải đặt VANI_STOREFRONT_URL bằng giá trị này (G36).
process.env.STOREFRONT_URL ??= /^STOREFRONT_URL=(.+)$/m.exec(local)?.[1]?.trim();
process.env.VANISHOP_CONTRACT_CHECK = "strict";

// Test hợp đồng gọi VaniShop thật (L2/L3 trong PLAN §5) và kiểm response ở chế độ strict.
process.env.VANISHOP_URL ??= "http://vanishop.test";
process.env.VANISHOP_CONTRACT_CHECK = "strict";

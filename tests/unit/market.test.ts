import { orderAddressLine } from "lib/catalog/address";
import { storefrontApi } from "lib/vanishop/client";
import { pickShipTo } from "lib/vanishop/market";
import { afterEach, describe, expect, it, vi } from "vitest";

const vn = {
  country: "VN",
  label: "Việt Nam",
  market: "vn",
  currency: "VND",
  international: false,
  region_required: false,
  postal_code_required: false,
};
const us = {
  country: "US",
  label: "Hoa Kỳ",
  market: "intl",
  currency: "USD",
  international: true,
  region_required: true,
  postal_code_required: true,
};

describe("Giao đến", () => {
  it("nước trong cookie; nước lạ hoặc chưa chọn → thị trường mặc định", () => {
    const market = { current: "vn", options: [us, vn] };
    expect(pickShipTo(market, "US")).toBe(us);
    expect(pickShipTo(market, "FR")).toBe(vn);
    expect(pickShipTo(market, undefined)).toBe(vn);
    expect(pickShipTo({ current: "vn", options: [] }, "US")).toBeNull();
  });
});

describe("X-Vani-Market", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("gửi khi có thị trường, không gửi khi cửa hàng một thị trường", async () => {
    vi.stubEnv("VANISHOP_URL", "https://api.example.test");
    vi.stubEnv("VANISHOP_CONTRACT_CHECK", "off");
    const sent: (string | null)[] = [];
    vi.stubGlobal("fetch", async (request: Request) => {
      sent.push(request.headers.get("X-Vani-Market"));
      return Response.json({ data: {} });
    });
    await storefrontApi({ market: "intl" }).GET("/store");
    await storefrontApi().GET("/store");
    expect(sent).toEqual(["intl", null]);
  });
});

describe("địa chỉ của đơn", () => {
  it("trong nước: đường, phường, tỉnh; nước khác: thành phố, bang + mã bưu chính, tên nước", () => {
    expect(
      orderAddressLine({ street_line: "1 Lê Lợi", ward_name: "Bến Thành", province_name: "TP. Hồ Chí Minh", country_code: "VN" }, "vi"),
    ).toBe("1 Lê Lợi, Bến Thành, TP. Hồ Chí Minh");
    const abroad = { street_line: "1 Main St", ward_name: "", province_name: "", city: "Austin", region: "TX", postal_code: "78701" };
    expect(orderAddressLine({ ...abroad, country_code: "US" }, "en")).toBe("1 Main St, Austin, TX 78701, United States");
  });
});

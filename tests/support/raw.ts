/** Gọi thẳng Storefront API khi test cần header/mã lỗi thô (không qua StorefrontApi). */
export async function raw(path: string, init: RequestInit = {}): Promise<{ response: Response; body: unknown }> {
  const response = await fetch(`${process.env.VANISHOP_URL}/api/storefront/v1${path}`, {
    ...init,
    headers: { Accept: "application/json", ...(init.headers as Record<string, string>) },
  });
  const text = await response.text();
  return { response, body: text ? JSON.parse(text) : undefined };
}

/**
 * VaniShop đang tắt headless (Admin → Cài đặt → Giao diện: storefront tích hợp) → URL trong API trỏ về trang Blade, các ca
 * kiểm origin của storefront ngoài không áp dụng được.
 */
export async function bladeMode(): Promise<boolean> {
  const { body } = await raw("/menus/header");
  return (body as { data: { url: string | null }[] }).data.some((item) => item.url?.startsWith(`${process.env.VANISHOP_URL}/`));
}

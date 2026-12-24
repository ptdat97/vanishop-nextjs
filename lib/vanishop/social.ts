import "server-only";

import { splitLocale } from "lib/i18n/paths";
import { cookies, headers } from "next/headers";
import { DEVICE, signedIn } from "./auth";
import { guestCartRef } from "./cart";
import { cached, clientOf, storefrontApi, unwrap } from "./client";
import { storefrontOrigin } from "./config";
import type { paths } from "./generated/storefront";
import { currentMarket } from "./market";

export type SocialProvider = paths["/auth/social"]["get"]["responses"]["200"]["content"]["application/json"]["data"][number];

/** Cookie httpOnly giữ `state` của lượt đăng nhập đang chạy (10 phút, như VaniShop): callback chỉ nhận đúng trình duyệt đã bắt đầu. */
const STATE_COOKIE = "vs_social";
const STATE_MAX_AGE = 600;

/** Nhà cung cấp đang bật (G32 đóng ở Core 0.5.162); `[]` khi cửa hàng không bật nhà cung cấp nào. */
export async function getSocialProviders(locale?: string): Promise<SocialProvider[]> {
  return unwrap(await storefrontApi({ locale }).GET("/auth/social", { fetch: cached(["store"]) })).data;
}

/** URL callback của Next cho một nhà cung cấp — phải nằm dưới một tiền tố trong `VANI_AUTH_REDIRECT_URIS` của VaniShop. */
export function callbackUrl(provider: string): string {
  return `${storefrontOrigin()}/tai-khoan/dang-nhap/mxh/${encodeURIComponent(provider)}`;
}

/** Bắt đầu: lấy URL của nhà cung cấp, giữ `state` + trang quay về trong cookie. */
export async function startSocial(provider: string, back: string): Promise<string> {
  const { data } = unwrap(
    await storefrontApi({ client: clientOf(await headers()), market: await currentMarket() }).POST("/auth/social/{provider}/start", {
      params: { path: { provider } },
      body: { redirect_uri: callbackUrl(provider) },
    }),
  );
  (await cookies()).set(STATE_COOKIE, JSON.stringify({ provider, state: data.state, back }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/tai-khoan/dang-nhap/mxh",
    maxAge: STATE_MAX_AGE,
  });
  return data.url;
}

/** Trang quay về của lượt đang chạy, kèm tiền tố ngôn ngữ — URL callback cố định nên ngôn ngữ chỉ còn ở đây. */
export async function pendingSocialBack(): Promise<string | null> {
  const raw = (await cookies()).get(STATE_COOKIE)?.value;
  try {
    return raw ? (JSON.parse(raw) as { back: string }).back : null;
  } catch {
    return null;
  }
}

/**
 * Hoàn tất ở callback: `state` trên URL phải khớp cookie của trình duyệt này (chống đăng nhập giả mạo), tham số còn lại của
 * nhà cung cấp chuyển nguyên cho VaniShop; giỏ vãng lai được gộp như đăng nhập email. Trả trang quay về.
 */
export async function completeSocial(provider: string, query: URLSearchParams): Promise<string> {
  const jar = await cookies();
  const raw = jar.get(STATE_COOKIE)?.value;
  jar.delete({ name: STATE_COOKIE, path: "/tai-khoan/dang-nhap/mxh" });
  const pending = raw ? (JSON.parse(raw) as { provider: string; state: string; back: string }) : null;
  const state = query.get("state");
  if (!pending || pending.provider !== provider || !state || state !== pending.state) {
    throw new Error("social_state_mismatch");
  }
  const params = Object.fromEntries([...query.entries()].filter(([key]) => key !== "state"));
  const cart = await guestCartRef();
  const result = unwrap(
    await storefrontApi({
      locale: splitLocale(pending.back).locale,
      cartToken: cart?.token,
      client: clientOf(await headers()),
      market: await currentMarket(),
    }).POST("/auth/social/{provider}/complete", {
      params: { path: { provider } },
      body: { state, params, device: DEVICE, cart_id: cart?.id ?? null },
    }),
  );
  await signedIn(result.meta.token, cart !== null);
  return pending.back;
}

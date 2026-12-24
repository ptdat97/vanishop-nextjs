import "server-only";
import { isIP } from "node:net";

import { DEFAULT_LOCALE, type Locale } from "lib/i18n/paths";
import { getLocale } from "lib/i18n/server";
import { unstable_rethrow } from "next/navigation";
import createClient, { type Client, type Middleware } from "openapi-fetch";
import { storefrontCache } from "./cache-tags";
import { STOREFRONT_API_PREFIX, contractCheck, storefrontKey, vanishopOrigin } from "./config";
import { contract } from "./contract";
import { VaniApiError } from "./errors";
import type { paths } from "./generated/storefront";

export type StorefrontPaths = paths;

export type RequestContext = {
  /** Ngôn ngữ nội dung (`X-Vani-Locale`); bỏ trống → ngôn ngữ của đường dẫn đang mở. Không dùng Accept-Language của trình duyệt (api.md §1). */
  locale?: string;
  /** Mã thị trường khách chọn ở "Giao đến" (`X-Vani-Market`, ADR-061); bỏ trống → thị trường mặc định của ngôn ngữ. */
  market?: string;
  /** Bearer token của khách — chỉ có ở BFF (cookie httpOnly), không bao giờ gửi xuống trình duyệt. */
  customerToken?: string | null;
  /**
   * IP và trình duyệt của khách khi BFF gọi thay trình duyệt (rate limit, lọc trùng lượt xem theo IP). VaniShop chỉ
   * dùng `X-Forwarded-For` khi máy chủ Next nằm trong `VANI_TRUSTED_PROXIES` (docs/15-security §5.2).
   */
  client?: { ip?: string | null; userAgent?: string | null };
  /** Token giỏ vãng lai (`X-Vani-Cart-Token`) — chỉ ở BFF (cookie httpOnly `vs_cart`). */
  cartToken?: string | null;
  /** Token xem đơn không cần tài khoản (`X-Vani-Order-Token`). */
  orderToken?: string | null;
};

/**
 * Query theo quy ước Storefront API: danh sách lặp khoá (`variant_ids[]=1&variant_ids[]=2`), nhóm lồng dạng
 * `opt[color]=white,black` (deepObject — OpenAPI khai `style` từng tham số).
 */
const querySerializer = { array: { style: "form", explode: true }, object: { style: "deepObject", explode: true } } as const;

/**
 * Request không thay mặt khách nào (không IP khách, không token): request của chính máy chủ Next → gửi khoá storefront để
 * tính rate limit theo khoá (G23). Request thay mặt khách giữ tính theo IP khách.
 */
function ownRequest(context: RequestContext): boolean {
  return !context.client && !context.customerToken && !context.cartToken && !context.orderToken;
}

/** Ngôn ngữ của trang đang dựng (tiền tố `/en`); mặc định thì không gửi để dùng chung bản cache. Ngoài request → mặc định. */
async function requestLocale(): Promise<Locale | undefined> {
  try {
    const locale = await getLocale();
    return locale === DEFAULT_LOCALE ? undefined : locale;
  } catch (error) {
    unstable_rethrow(error);
    return undefined;
  }
}

/** Kênh, ngôn ngữ và token khách cho mọi request. */
function contextMiddleware(context: RequestContext): Middleware {
  const key = ownRequest(context) ? storefrontKey() : null;
  return {
    async onRequest({ request }) {
      request.headers.delete("X-Vani-Storefront-Key");
      request.headers.delete("X-Forwarded-For");
      request.headers.set("Accept", "application/json");
      request.headers.set("X-Vani-Source", "web");
      const locale = context.locale ?? (await requestLocale());
      if (locale) request.headers.set("X-Vani-Locale", locale);
      if (context.market) request.headers.set("X-Vani-Market", context.market);
      if (context.customerToken) request.headers.set("Authorization", `Bearer ${context.customerToken}`);
      if (context.cartToken) request.headers.set("X-Vani-Cart-Token", context.cartToken);
      if (context.orderToken) request.headers.set("X-Vani-Order-Token", context.orderToken);
      if (context.client?.ip) request.headers.set("X-Forwarded-For", context.client.ip);
      if (context.client?.userAgent) request.headers.set("User-Agent", context.client.userAgent);
      const hasToken = ["Authorization", "X-Vani-Cart-Token", "X-Vani-Order-Token"].some((header) => request.headers.has(header));
      if (key && !hasToken && (request.method === "GET" || request.method === "HEAD")) request.headers.set("X-Vani-Storefront-Key", key);
      return new Request(request, { redirect: "error" });
    },
  };
}

/** Lớp L2 (PLAN §5): đối chiếu response thật với OpenAPI/JSON Schema đã đồng bộ. */
export const contractMiddleware: Middleware = {
  async onResponse({ request, response }) {
    const mode = contractCheck();
    if (mode === "off" || response.status === 304) return response;

    const text = await response.clone().text();
    let body: unknown = text === "" ? undefined : text;
    try {
      if (text !== "") body = JSON.parse(text);
    } catch {
      // thân không phải JSON: vẫn đưa vào kiểm để lộ lệch hợp đồng
    }
    const result = contract().validate(request.method, new URL(request.url).pathname, response.status, body);
    if (result.status === "valid") {
      if (result.undocumented) {
        console.warn(
          `[contract] ${result.operation} → ${response.status} có trường không có trong schema: ${result.undocumented.join(", ")}`,
        );
      }
      return response;
    }

    const message =
      result.status === "invalid"
        ? `[contract] ${result.operation} → ${response.status} lệch schema:\n  ${result.errors.join("\n  ")}`
        : `[contract] ${result.reason}`;
    if (mode === "strict" && result.status === "invalid") throw new Error(message);
    console.warn(message, `(correlation ${response.headers.get("X-Correlation-Id") ?? "?"})`);
    return response;
  },
};

/** Client có kiểu (path/query/header/body/response) sinh từ OpenAPI của Storefront API v1. */
export function storefrontApi(context: RequestContext = {}): Client<paths> {
  const client = createClient<paths>({ baseUrl: `${vanishopOrigin()}${STOREFRONT_API_PREFIX}`, querySerializer, fetch: noStoreFetch });
  client.use(contextMiddleware(context), contractMiddleware);
  return client;
}

/**
 * Client có kiểu cho API của plugin (`/x/<plugin>/…`), sinh từ `openapi.json` của plugin. Cùng ngữ cảnh và kiểm hợp
 * đồng như Storefront API; thao tác của plugin đã nằm trong `contract()`.
 */
export function pluginApi<P extends {}>(prefix: `/x/${string}`, context: RequestContext = {}): Client<P> {
  const client = createClient<P>({ baseUrl: `${vanishopOrigin()}${STOREFRONT_API_PREFIX}${prefix}`, querySerializer, fetch: noStoreFetch });
  client.use(contextMiddleware(context), contractMiddleware);
  return client;
}

/**
 * `fetch` cho dữ liệu công khai được cache ở Next theo tag (catalog, menu, vỏ cửa hàng).
 * Không dùng cho giỏ, checkout, `me/*` hay request có token khách.
 */
export function cached(tags: string[], revalidate = 60): (input: Request) => Promise<Response> {
  return (input) => fetch(input, { next: { revalidate, tags: [storefrontCache, ...tags] } } as RequestInit);
}

/** Mặc định: không cache (giỏ, đơn, tài khoản). */
export function noStoreFetch(input: Request): Promise<Response> {
  return fetch(input, { cache: "no-store" });
}

/** `data` của response thành công, hoặc ném `VaniApiError` theo định dạng lỗi chung. */
export function unwrap<T>(result: { data?: T; error?: unknown; response: Response }): T {
  if (result.error !== undefined || !result.response.ok) {
    throw VaniApiError.fromResponse(result.response.status, result.error, result.response.headers.get("X-Correlation-Id"));
  }
  return result.data as T;
}

/** Chỉ tin header IP riêng do ingress của Next ghi đè và bảo vệ. */
export function clientOf(headers: Headers): NonNullable<RequestContext["client"]> {
  const name = process.env.VANISHOP_TRUSTED_CLIENT_IP_HEADER?.trim();
  const candidate = name && /^[a-z0-9-]+$/i.test(name) ? headers.get(name)?.trim() : undefined;
  return { ip: candidate && isIP(candidate) ? candidate : null, userAgent: headers.get("user-agent") };
}

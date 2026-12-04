import "server-only";

import { STOREFRONT_API_PREFIX, contractCheck, vanishopOrigin } from "./config";
import { contract } from "./contract";
import { VaniApiError } from "./errors";
import type { paths } from "./generated/storefront";
import { buildQuery, fillPath, type QueryParams } from "./http";

/*
 * GAP-G9: OpenAPI của Storefront API chỉ mô tả response (không khai báo tham số path/query/header, 3/34 thao tác ghi có
 * requestBody), nên chưa dùng được client sinh hoàn toàn từ spec (openapi-fetch). Hàm dưới lấy kiểu response từ spec,
 * còn tham số request do nơi gọi truyền theo docs/06-api/api.md. Khi spec đủ phía request, thay bằng openapi-fetch.
 */

export type StorefrontPaths = paths;
type Method = "get" | "post" | "put" | "patch" | "delete";
type OperationOf<P extends keyof paths, M extends Method> = paths[P] extends Record<M, infer O> ? O : never;
type JsonOf<R> = R extends { content: { "application/json": infer B } } ? B : undefined;
type Responses<P extends keyof paths, M extends Method> = OperationOf<P, M> extends { responses: infer R } ? R : never;

/** Thân response thành công (200 hoặc 201) của một thao tác theo OpenAPI. */
export type ApiSuccess<P extends keyof paths, M extends Method> =
  Responses<P, M> extends { 200: infer R } ? JsonOf<R> : Responses<P, M> extends { 201: infer R } ? JsonOf<R> : undefined;

export type RequestContext = {
  /** Ngôn ngữ nội dung (`X-Vani-Locale`). Không dùng Accept-Language của trình duyệt (api.md §1). */
  locale?: string;
  /** Bearer token của khách — chỉ có ở BFF (cookie httpOnly), không bao giờ gửi xuống trình duyệt. */
  customerToken?: string | null;
};

export type CallOptions = {
  path?: Record<string, string | number>;
  query?: QueryParams;
  body?: unknown;
  headers?: Record<string, string>;
  /** Next.js cache: `{ next: { revalidate, tags } }` cho dữ liệu công khai; mặc định không cache. */
  init?: RequestInit;
};

export type ApiResult<T> = { data: T; response: Response };

/** Dữ liệu công khai (catalog, menu, vỏ cửa hàng): cache ở Next theo tag. Không dùng khi có token khách. */
export function cached(tags: string[], revalidate = 60): RequestInit {
  return { next: { revalidate, tags } } as RequestInit;
}

export class StorefrontApi {
  constructor(private readonly context: RequestContext = {}) {}

  get<P extends keyof paths>(path: P, options: CallOptions = {}) {
    return this.call<P, "get">("get", path, options);
  }
  post<P extends keyof paths>(path: P, options: CallOptions = {}) {
    return this.call<P, "post">("post", path, options);
  }
  put<P extends keyof paths>(path: P, options: CallOptions = {}) {
    return this.call<P, "put">("put", path, options);
  }
  patch<P extends keyof paths>(path: P, options: CallOptions = {}) {
    return this.call<P, "patch">("patch", path, options);
  }
  delete<P extends keyof paths>(path: P, options: CallOptions = {}) {
    return this.call<P, "delete">("delete", path, options);
  }

  async call<P extends keyof paths, M extends Method>(method: M, template: P, options: CallOptions): Promise<ApiResult<ApiSuccess<P, M>>> {
    const pathname = `${STOREFRONT_API_PREFIX}${fillPath(template, options.path)}`;
    const url = `${vanishopOrigin()}${pathname}${buildQuery(options.query)}`;

    const headers = new Headers(options.headers);
    headers.set("Accept", "application/json");
    headers.set("X-Vani-Source", "web");
    if (this.context.locale) headers.set("X-Vani-Locale", this.context.locale);
    if (this.context.customerToken) headers.set("Authorization", `Bearer ${this.context.customerToken}`);

    let body: BodyInit | undefined;
    if (options.body instanceof FormData) {
      body = options.body;
    } else if (options.body !== undefined) {
      headers.set("Content-Type", "application/json");
      body = JSON.stringify(options.body);
    }

    const init: RequestInit = { cache: "no-store", ...options.init, method: method.toUpperCase(), headers, body };
    if ((init as { next?: unknown }).next) delete init.cache;
    const response = await fetch(url, init);

    const text = await response.text();
    let payload: unknown = undefined;
    if (text !== "") {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = text;
      }
    }

    checkContract(method, pathname, response, payload);

    if (!response.ok && response.status !== 304) {
      throw VaniApiError.fromResponse(response.status, payload, response.headers.get("X-Correlation-Id"));
    }
    return { data: payload as ApiSuccess<P, M>, response };
  }
}

export function storefrontApi(context: RequestContext = {}): StorefrontApi {
  return new StorefrontApi(context);
}

/** Lớp L2 (PLAN §5): đối chiếu response thật với OpenAPI/JSON Schema đã đồng bộ. */
function checkContract(method: string, pathname: string, response: Response, payload: unknown): void {
  const mode = contractCheck();
  if (mode === "off" || response.status === 304) return;

  const result = contract().validate(method, pathname, response.status, payload);
  if (result.status === "valid") return;

  const message =
    result.status === "invalid"
      ? `[contract] ${result.operation} → ${response.status} lệch schema:\n  ${result.errors.join("\n  ")}`
      : `[contract] ${result.reason}`;
  if (mode === "strict" && result.status === "invalid") throw new Error(message);
  console.warn(message, `(correlation ${response.headers.get("X-Correlation-Id") ?? "?"})`);
}

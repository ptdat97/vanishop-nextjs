/**
 * Lỗi của Storefront API theo định dạng chung (docs/06-api/api.md §2):
 * `{ error: { code, message, details?, correlation_id } }`. UI rẽ nhánh theo `code`, không theo `message`.
 */
export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    details?: unknown;
    correlation_id?: string;
  };
};

export class VaniApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: unknown = undefined,
    readonly correlationId: string | undefined = undefined,
  ) {
    super(message);
    this.name = "VaniApiError";
  }

  static fromResponse(status: number, body: unknown, correlationId?: string | null): VaniApiError {
    if (isApiErrorBody(body)) {
      const { code, message, details, correlation_id } = body.error;
      return new VaniApiError(status, code, message, details, correlation_id ?? correlationId ?? undefined);
    }
    // Phản hồi lỗi không theo định dạng chung cũng là một gap hợp đồng: giữ mã HTTP để vẫn xử lý được.
    return new VaniApiError(status, `http.${status}`, `HTTP ${status}`, body, correlationId ?? undefined);
  }

  is(code: string): boolean {
    return this.code === code;
  }
}

export function isApiErrorBody(body: unknown): body is ApiErrorBody {
  if (typeof body !== "object" || body === null || !("error" in body)) return false;
  const error = (body as { error: unknown }).error;
  return (
    typeof error === "object" &&
    error !== null &&
    typeof (error as { code?: unknown }).code === "string" &&
    typeof (error as { message?: unknown }).message === "string"
  );
}

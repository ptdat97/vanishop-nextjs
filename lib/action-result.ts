import { VaniApiError } from "lib/vanishop/errors";

/** Kết quả server action cho form: lỗi nghiệp vụ/validate của VaniShop → thông điệp + lỗi từng ô; lỗi khác ném tiếp. */
export type FormResult = { ok: true; message?: string } | { ok: false; code: string; message: string; fields: Record<string, string> };

export function formFailure(error: unknown): Extract<FormResult, { ok: false }> {
  if (!(error instanceof VaniApiError) || error.status >= 500) throw error;
  const fields: Record<string, string> = {};
  if (Array.isArray(error.details)) {
    for (const item of error.details as { field?: string; messages?: string[] }[]) {
      if (item.field && item.messages?.[0]) fields[item.field] ??= item.messages[0];
    }
  }
  return { ok: false, code: error.code, message: error.message, fields };
}

/** Chỉ cho quay lại đường dẫn nội bộ (chống open redirect). */
export function safeBack(value: FormDataEntryValue | string | null | undefined, fallback = "/tai-khoan"): string {
  const back = typeof value === "string" ? value : "";
  return back.startsWith("/") && !back.startsWith("//") ? back : fallback;
}

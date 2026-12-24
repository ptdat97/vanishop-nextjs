import type { en } from "./en";

/**
 * Chữ giao diện: khoá là chính câu tiếng Việt, `en.ts` là bản tiếng Anh. Thiếu bản dịch thì không biên dịch được. Một câu cần hai
 * bản dịch thì thêm ngữ cảnh sau dấu `|` (vd. `Thanh toán|nút`); tiếng Việt in phần trước dấu đó.
 */
export type MessageKey = keyof typeof en;
export type Messages = Record<string, string>;
export type Vars = Record<string, string | number>;
export type Translate = (key: MessageKey, vars?: Vars) => string;

export function translator(messages: Messages | null): Translate {
  return (key, vars) => {
    const text = messages?.[key] ?? key.split("|")[0]!;
    return vars ? text.replace(/\{(\w+)\}/g, (hole, name: string) => String(vars[name] ?? hole)) : text;
  };
}

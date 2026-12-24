"use client";

import { useT } from "lib/i18n/client";
import type { FormResult } from "lib/action-result";
import { createContext, useActionState, useContext, useId, type ReactNode } from "react";

const ResultContext = createContext<FormResult | null>(null);

/** Form gọi server action (`useActionState`): thông báo ở đầu, lỗi validate của VaniShop gắn vào ô cùng tên. */
export function ActionForm({
  action,
  children,
  className = "grid gap-4",
  submit,
}: {
  action: (state: FormResult | null, form: FormData) => Promise<FormResult>;
  children: ReactNode;
  className?: string;
  submit: string;
}) {
  const t = useT();
  const [result, dispatch, pending] = useActionState(action, null);
  return (
    <ResultContext.Provider value={result}>
      <form action={dispatch} className={className} aria-busy={pending}>
        {result ? (
          <p
            role={result.ok ? "status" : "alert"}
            className={`rounded px-3 py-2 text-sm ${result.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}
          >
            {result.message}
          </p>
        ) : null}
        {children}
        <button
          type="submit"
          disabled={pending}
          className="justify-self-start rounded-full bg-black px-6 py-2.5 text-sm text-white disabled:opacity-50"
        >
          {pending ? t("Đang gửi…") : submit}
        </button>
      </form>
    </ResultContext.Provider>
  );
}

type InputProps = {
  name: string;
  label: string;
  type?: string;
  defaultValue?: string | null;
  required?: boolean;
  autoComplete?: string;
  maxLength?: number;
  hint?: string;
};

export function Input({ name, label, type = "text", defaultValue, required, autoComplete, maxLength, hint }: InputProps) {
  const result = useContext(ResultContext);
  const error = result && !result.ok ? result.fields[name] : undefined;
  const id = useId();
  const described = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className="grid gap-1 text-sm">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        defaultValue={defaultValue ?? undefined}
        required={required}
        autoComplete={autoComplete}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={described}
        className="rounded border px-3 py-2"
      />
      {hint ? (
        <span id={`${id}-hint`} className="text-xs text-neutral-500">
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={`${id}-error`} className="text-red-600">
          {error}
        </span>
      ) : null}
    </div>
  );
}

/** Email lấy từ link trong email (`?email=`): có thì gửi kèm ẩn, thiếu (link cũ) thì cho khách nhập. */
export function LinkEmail({ email }: { email: string | null }) {
  const t = useT();
  return email ? (
    <>
      <input type="hidden" name="email" value={email} />
      <FieldError name="email" />
    </>
  ) : (
    <Input name="email" label={t("Email")} type="email" autoComplete="email" required maxLength={190} />
  );
}

export function FieldError({ name }: { name: string }) {
  const result = useContext(ResultContext);
  const error = result && !result.ok ? result.fields[name] : undefined;
  return error ? <span className="text-sm text-red-600">{error}</span> : null;
}

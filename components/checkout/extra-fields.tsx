"use client";

import type { Quote } from "lib/vanishop/checkout";

export type ExtraField = Quote["extra_fields"][number];
export type ExtraValues = Record<string, Record<string, string | number | boolean | null>>;

/**
 * Trường checkout plugin khai báo (`quote.extra_fields`, Core 0.5.159): giá trị gửi trong `extra[plugin][key]`; Core kiểm
 * theo khai báo (số nguyên: `min`/`max` là giá trị, Core 0.5.203); danh sách dựng lại theo mỗi quote. Lỗi trả ở `issues[].field` = `extra.<plugin>.<key>`.
 */
export function ExtraFields({
  fields,
  values,
  onChange,
  errorFor,
}: {
  fields: ExtraField[];
  values: ExtraValues;
  onChange: (field: ExtraField, value: string | number | boolean | null) => void;
  errorFor: (field: string) => string | undefined;
}) {
  if (!fields.length) return null;
  const input = "w-full rounded border px-3 py-2";

  return (
    <fieldset className="grid gap-3" data-checkout-extra-fields>
      {fields.map((field) => {
        const id = `extra.${field.plugin}.${field.key}`;
        const value = values[field.plugin]?.[field.key] ?? null;
        const error = errorFor(id);
        const common = {
          id,
          required: field.required,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `${id}-error` : undefined,
        };
        let control;
        if (field.type === "bool") {
          control = (
            <label className="flex items-start gap-2 text-sm">
              <input {...common} type="checkbox" checked={value === true} onChange={(e) => onChange(field, e.target.checked)} />
              {field.label}
            </label>
          );
        } else if (field.type === "select") {
          control = (
            <select {...common} className={input} value={String(value ?? "")} onChange={(e) => onChange(field, e.target.value || null)}>
              <option value="" />
              {(field.options ?? []).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          );
        } else if (field.type === "text") {
          control = (
            <textarea
              {...common}
              className={input}
              rows={2}
              maxLength={field.max ?? undefined}
              value={String(value ?? "")}
              onChange={(e) => onChange(field, e.target.value || null)}
            />
          );
        } else {
          control = (
            <input
              {...common}
              className={input}
              type={field.type === "int" ? "number" : field.type === "date" ? "date" : "text"}
              {...(field.type === "int"
                ? { min: field.min ?? undefined, max: field.max ?? undefined, step: 1 }
                : { maxLength: field.max ?? undefined })}
              value={String(value ?? "")}
              onChange={(e) =>
                onChange(field, e.target.value === "" ? null : field.type === "int" ? Number(e.target.value) : e.target.value)
              }
            />
          );
        }
        return (
          <div key={id} className="grid gap-1 text-sm">
            {field.type === "bool" ? null : (
              <label htmlFor={id}>
                {field.label}
                {field.required ? <span aria-hidden="true"> *</span> : null}
              </label>
            )}
            {control}
            {field.help ? <p className="text-xs text-neutral-500">{field.help}</p> : null}
            {error ? (
              <p id={`${id}-error`} className="text-red-600">
                {error}
              </p>
            ) : null}
          </div>
        );
      })}
    </fieldset>
  );
}

"use client";

import { quoteCheckout, submitOrder, type CheckoutIssue } from "app/actions/checkout";
import { VoucherWallet } from "components/cart/voucher-wallet";
import { ExtraFields, type ExtraValues } from "./extra-fields";
import type { CheckoutInput, Division, Quote } from "lib/vanishop/checkout";
import type { Wallet } from "lib/vanishop/coupons";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";

type Form = {
  full_name: string;
  phone: string;
  email: string;
  province_code: string;
  ward_code: string;
  street_line: string;
  shipping_method: string;
  payment_method: string;
  note: string;
  marketing_email: boolean;
};

const EMPTY: Form = {
  full_name: "",
  phone: "",
  email: "",
  province_code: "",
  ward_code: "",
  street_line: "",
  shipping_method: "",
  payment_method: "",
  note: "",
  marketing_email: false,
};

const newKey = () => crypto.randomUUID();

/**
 * Form thanh toán khách vãng lai. Mỗi thay đổi địa chỉ/phương thức gọi lại quote (server tính). Đặt hàng gửi
 * `expected_total` = tổng khách đang thấy và `Idempotency-Key` giữ nguyên khi gửi lại sau lỗi mạng; lỗi nghiệp vụ
 * (đã có câu trả lời) thì đổi key cho lần sau.
 */
export function CheckoutForm({
  provinces,
  initialQuote,
  wallet,
  voucherCodes,
  contact,
}: {
  provinces: Division[];
  initialQuote: Quote;
  /** Ví voucher của plugin `vani.coupon-code` khi đang bật. */
  wallet: Wallet | null;
  voucherCodes: string[];
  /** Khách đăng nhập: điền sẵn người nhận từ hồ sơ. */
  contact: { full_name: string; phone: string; email: string } | null;
}) {
  const [form, setForm] = useState<Form>(() => ({ ...EMPTY, ...contact }));
  const [wards, setWards] = useState<Division[]>([]);
  const [current, setQuote] = useState<Quote>(initialQuote);
  const [issues, setIssues] = useState<CheckoutIssue[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const key = useRef(newKey());
  // Tăng khi mã giảm giá của giỏ đổi (ví voucher) để quote lại.
  const [voucherRevision, setVoucherRevision] = useState(0);
  const [extra, setExtra] = useState<ExtraValues>({});

  const set = <K extends keyof Form>(field: K, value: Form[K]) => setForm((f) => ({ ...f, [field]: value }));

  const input = useMemo((): CheckoutInput => {
    const province = provinces.find((p) => p.code === form.province_code);
    const ward = wards.find((w) => w.code === form.ward_code);
    return {
      contact: { full_name: form.full_name || null, phone: form.phone || null, email: form.email || null },
      shipping_address: {
        province_code: province?.code ?? null,
        province_name: province?.name ?? null,
        ward_code: ward?.code ?? null,
        ward_name: ward?.name ?? null,
        street_line: form.street_line || null,
      },
      shipping_method: form.shipping_method || null,
      payment_method: form.payment_method || null,
      note: form.note || null,
      marketing_email: form.marketing_email,
      extra: Object.keys(extra).length ? extra : null,
    };
  }, [form, provinces, wards, extra]);

  useEffect(() => {
    setWards([]);
    if (!form.province_code) return;
    fetch(`/api/address/provinces/${encodeURIComponent(form.province_code)}/wards`)
      .then((r) => r.json() as Promise<{ data: Division[] }>)
      .then((body) => setWards(body.data ?? []))
      .catch(() => undefined);
  }, [form.province_code]);

  // Quote lại khi đổi thứ ảnh hưởng tổng tiền (địa chỉ, phương thức giao, mã giảm giá).
  const quoteKey = `${form.province_code}|${form.ward_code}|${form.shipping_method}|${form.payment_method}|${voucherRevision}`;
  useEffect(() => {
    let cancelled = false;
    void quoteCheckout({
      shipping_address: input.shipping_address,
      shipping_method: input.shipping_method,
      payment_method: input.payment_method,
    }).then((result) => {
      if (cancelled) return;
      if (result.ok && result.quote) setQuote(result.quote);
      else if (!result.ok) setMessage(result.message);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteKey]);

  const issueFor = (field: string) => issues.find((i) => i.field === field || i.field?.endsWith(`.${field}`))?.message;

  const submit = () =>
    start(async () => {
      setMessage(null);
      setIssues([]);
      let result;
      try {
        result = await submitOrder({ ...input, expected_total: current.total.amount }, key.current);
      } catch {
        // Lỗi mạng: giữ key — gửi lại sẽ không tạo đơn thứ hai.
        setMessage("Không gửi được đơn. Vui lòng thử lại.");
        return;
      }
      if (!result) return; // thành công: server action đã chuyển sang trang đơn
      key.current = newKey();
      setIssues(result.issues);
      setMessage(result.message);
      if (result.code === "checkout.totals_changed") {
        const fresh = await quoteCheckout(input);
        if (fresh.ok && fresh.quote) setQuote(fresh.quote);
      }
    });

  const field = "w-full rounded border px-3 py-2";

  return (
    <form
      className="grid gap-8 md:grid-cols-[1fr_340px]"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="grid content-start gap-4">
        <fieldset className="grid gap-3">
          <legend className="mb-2 font-semibold">Người nhận</legend>
          <Field label="Họ tên" error={issueFor("full_name")}>
            <input
              className={field}
              required
              maxLength={120}
              value={form.full_name}
              onChange={(e) => set("full_name", e.target.value)}
              autoComplete="name"
            />
          </Field>
          <Field label="Số điện thoại" error={issueFor("phone")}>
            <input
              className={field}
              required
              maxLength={20}
              type="tel"
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              autoComplete="tel"
            />
          </Field>
          <Field label="Email (không bắt buộc)" error={issueFor("email")}>
            <input
              className={field}
              maxLength={190}
              type="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              autoComplete="email"
            />
          </Field>
        </fieldset>

        <fieldset className="grid gap-3">
          <legend className="mb-2 font-semibold">Địa chỉ giao hàng</legend>
          <Field label="Tỉnh/Thành phố" error={issueFor("province_code")}>
            <select
              className={field}
              required
              value={form.province_code}
              onChange={(e) => setForm((f) => ({ ...f, province_code: e.target.value, ward_code: "" }))}
            >
              <option value="">Chọn tỉnh/thành</option>
              {provinces.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Phường/Xã" error={issueFor("ward_code")}>
            <select
              className={field}
              required
              value={form.ward_code}
              onChange={(e) => set("ward_code", e.target.value)}
              disabled={!wards.length}
            >
              <option value="">Chọn phường/xã</option>
              {wards.map((w) => (
                <option key={w.code} value={w.code}>
                  {w.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Số nhà, đường" error={issueFor("street_line")}>
            <input
              className={field}
              required
              maxLength={255}
              value={form.street_line}
              onChange={(e) => set("street_line", e.target.value)}
              autoComplete="street-address"
            />
          </Field>
        </fieldset>

        <fieldset className="grid gap-2">
          <legend className="mb-2 font-semibold">Giao hàng</legend>
          {current.shipping_options.length === 0 ? <p className="text-sm text-neutral-500">Chọn địa chỉ để xem cách giao.</p> : null}
          {current.shipping_options.map((option) => (
            <label key={option.code} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="shipping_method"
                value={option.code}
                checked={form.shipping_method === option.code}
                onChange={() => set("shipping_method", option.code)}
              />
              <span className="flex-1">{option.label}</span>
              <span>{option.fee.formatted}</span>
            </label>
          ))}
          {issueFor("shipping_method") ? <p className="text-sm text-red-600">{issueFor("shipping_method")}</p> : null}
        </fieldset>

        <fieldset className="grid gap-2">
          <legend className="mb-2 font-semibold">Thanh toán</legend>
          {current.payment_methods.map((method) => (
            <label key={method.code} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="payment_method"
                value={method.code}
                checked={form.payment_method === method.code}
                onChange={() => set("payment_method", method.code)}
              />
              {method.label}
            </label>
          ))}
          {issueFor("payment_method") ? <p className="text-sm text-red-600">{issueFor("payment_method")}</p> : null}
        </fieldset>

        <ExtraFields
          fields={current.extra_fields}
          values={extra}
          onChange={(f, value) => setExtra((all) => ({ ...all, [f.plugin]: { ...all[f.plugin], [f.key]: value } }))}
          errorFor={(name) => issues.find((i) => i.field === name)?.message}
        />

        <Field label="Ghi chú" error={issueFor("note")}>
          <textarea className={field} maxLength={500} value={form.note} onChange={(e) => set("note", e.target.value)} />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.marketing_email} onChange={(e) => set("marketing_email", e.target.checked)} />
          Nhận email ưu đãi
        </label>
      </div>

      <aside className="grid content-start gap-3 rounded-lg border p-4 text-sm">
        <ul className="grid gap-2">
          {current.lines.map((line) => (
            <li key={line.variant_id} className="flex justify-between gap-2">
              <span>
                {line.name} × {line.quantity}
              </span>
              <span>{line.total.formatted}</span>
            </li>
          ))}
        </ul>
        <dl className="grid grid-cols-2 gap-1 border-t pt-3">
          <dt>Tạm tính</dt>
          <dd className="text-right">{current.subtotal.formatted}</dd>
          {current.adjustments.map((a) => (
            <Row key={`${a.type}:${a.code}`} label={a.label} value={a.amount.formatted} />
          ))}
          <dt>Phí giao</dt>
          <dd className="text-right">{current.shipping_fee?.formatted ?? "—"}</dd>
          <dt className="font-semibold">Tổng</dt>
          <dd className="text-right font-semibold" data-total={current.total.amount}>
            {current.total.formatted}
          </dd>
        </dl>
        {wallet ? <VoucherWallet wallet={wallet} codes={voucherCodes} onApplied={() => setVoucherRevision((r) => r + 1)} /> : null}
        {current.rejected_vouchers.length ? (
          <p className="text-amber-700">Mã không dùng được: {current.rejected_vouchers.map((v) => v.code).join(", ")}</p>
        ) : null}
        {message ? (
          <p role="alert" className="text-red-600">
            {message}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={pending || !current.cart_ready}
          className="rounded-full bg-black px-6 py-3 text-white disabled:opacity-50"
        >
          {pending ? "Đang đặt hàng…" : "Đặt hàng"}
        </button>
      </aside>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1 text-sm">
      {label}
      {children}
      {error ? <span className="text-red-600">{error}</span> : null}
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt>{label}</dt>
      <dd className="text-right">{value}</dd>
    </>
  );
}

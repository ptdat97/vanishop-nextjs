"use client";

import { useHref, useT } from "lib/i18n/client";
import { FreeShippingProgress } from "components/order/free-shipping-progress";
import { PromotionHints } from "components/order/promotion-hints";
import { applyVouchers } from "app/actions/cart";
import { setShipToAction } from "app/actions/market";
import { quoteCheckout, submitOrder, type CheckoutIssue } from "app/actions/checkout";
import { VoucherWallet } from "components/cart/voucher-wallet";
import { ChevronDownIcon, ChevronLeftIcon, ShoppingBagIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { ImportDuties } from "components/order/import-duties";
import { LineComponents } from "components/order/line-components";
import { notifyCartChanged } from "lib/cart-events";
import Link from "components/link";
import { useRouter } from "next/navigation";
import { ExtraFields, type ExtraValues } from "./extra-fields";
import type { CheckoutInput, Division, Quote } from "lib/vanishop/checkout";
import { extensionOf } from "lib/vanishop/extensions";
import type { Wallet } from "lib/vanishop/coupons";
import type { ShipToOption } from "lib/vanishop/market";
import { Fragment, useEffect, useMemo, useRef, useState, useTransition } from "react";

type Form = {
  full_name: string;
  phone: string;
  email: string;
  country_code: string;
  city: string;
  region: string;
  postal_code: string;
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
  country_code: "",
  city: "",
  region: "",
  postal_code: "",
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
 * Thanh toán một trang (bố cục như checkout Blade 0.5.173): trái là form, phải là tóm tắt đơn trên nền nhạt (ảnh + số
 * lượng + phân loại từ `quote.lines`, mã giảm giá, các số tiền); điện thoại thu gọn tóm tắt sau nút ở đầu trang.
 *
 * Form thanh toán khách vãng lai. Mỗi thay đổi địa chỉ/phương thức gọi lại quote (server tính). Đặt hàng gửi
 * `expected_total` = tổng khách đang thấy và `Idempotency-Key` giữ nguyên khi gửi lại sau lỗi mạng; lỗi nghiệp vụ
 * (đã có câu trả lời) thì đổi key cho lần sau.
 */
export function CheckoutForm({
  provinces,
  countries,
  country,
  initialQuote,
  wallet,
  voucherCodes,
  contact,
}: {
  provinces: Division[];
  /** Các nước cửa hàng giao tới và nước đang chọn ở "Giao đến". */
  countries: ShipToOption[];
  country: string;
  initialQuote: Quote;
  /** Ví voucher của plugin `vani.coupon-code` khi đang bật. */
  wallet: Wallet | null;
  voucherCodes: string[];
  /** Khách đăng nhập: điền sẵn người nhận từ hồ sơ. */
  contact: { full_name: string; phone: string; email: string } | null;
}) {
  const href = useHref();
  const t = useT();
  const [form, setForm] = useState<Form>(() => ({ ...EMPTY, ...contact, country_code: country }));
  const [wards, setWards] = useState<Division[]>([]);
  const [current, setQuote] = useState<Quote>(initialQuote);
  const [issues, setIssues] = useState<CheckoutIssue[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const key = useRef(newKey());
  // Tăng khi mã giảm giá của giỏ đổi (ví voucher) để quote lại.
  const [voucherRevision, setVoucherRevision] = useState(0);
  const [extra, setExtra] = useState<ExtraValues>({});
  const [codes, setCodes] = useState(voucherCodes);
  // Ví voucher làm mới trang (router.refresh) → mã của giỏ đến lại qua props.
  const serverCodes = voucherCodes.join("\n");
  useEffect(() => setCodes(serverCodes ? serverCodes.split("\n") : []), [serverCodes]);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const set = <K extends keyof Form>(field: K, value: Form[K]) => setForm((f) => ({ ...f, [field]: value }));

  // Bộ ô địa chỉ và ô bắt buộc theo nước giao (`store.market.options`, G48).
  const destination = countries.find((option) => option.country === form.country_code);
  const international = destination?.international ?? false;

  const input = useMemo((): CheckoutInput => {
    const province = provinces.find((p) => p.code === form.province_code);
    const ward = wards.find((w) => w.code === form.ward_code);
    return {
      contact: { full_name: form.full_name || null, phone: form.phone || null, email: form.email || null },
      shipping_address: {
        country_code: form.country_code || null,
        ...(international
          ? { city: form.city || null, region: form.region || null, postal_code: form.postal_code || null }
          : {
              province_code: province?.code ?? null,
              province_name: province?.name ?? null,
              ward_code: ward?.code ?? null,
              ward_name: ward?.name ?? null,
            }),
        street_line: form.street_line || null,
      },
      shipping_method: form.shipping_method || null,
      payment_method: form.payment_method || null,
      note: form.note || null,
      marketing_email: form.marketing_email,
      extra: Object.keys(extra).length ? extra : null,
    };
  }, [form, provinces, wards, extra, international]);

  useEffect(() => {
    setWards([]);
    if (!form.province_code) return;
    fetch(href(`/api/address/provinces/${encodeURIComponent(form.province_code)}/wards`))
      .then((r) => r.json() as Promise<{ data: Division[] }>)
      .then((body) => setWards(body.data ?? []))
      .catch(() => undefined);
  }, [form.province_code]);

  // Trường của plugin có thể đổi tổng tiền (điểm thưởng `vani.loyalty`): quote lại sau khi khách ngừng gõ.
  const extraKey = JSON.stringify(extra);
  const [quotedExtra, setQuotedExtra] = useState(extraKey);
  useEffect(() => {
    const timer = setTimeout(() => setQuotedExtra(extraKey), 400);
    return () => clearTimeout(timer);
  }, [extraKey]);

  // Quote lại khi đổi thứ ảnh hưởng tổng tiền (địa chỉ, phương thức giao, mã giảm giá, trường của plugin).
  const quoteKey = `${form.country_code}|${form.province_code}|${form.ward_code}|${form.shipping_method}|${form.payment_method}|${voucherRevision}|${quotedExtra}`;
  useEffect(() => {
    let cancelled = false;
    void quoteCheckout({
      shipping_address: input.shipping_address,
      shipping_method: input.shipping_method,
      payment_method: input.payment_method,
      extra: input.extra,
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

  // Đổi nước: tiền tệ, phí giao, cách trả tiền và ô địa chỉ đều đổi theo → tính lại giỏ trước, rồi mới đổi form để quote.
  const router = useRouter();
  const changeCountry = (next: string) =>
    start(async () => {
      await setShipToAction(next);
      setForm((f) => ({ ...f, country_code: next, shipping_method: "", payment_method: "" }));
      setIssues([]);
      setMessage(null);
      router.refresh();
    });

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
        setMessage(t("Không gửi được đơn. Vui lòng thử lại."));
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

  const field =
    "w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-black focus:ring-1 focus:ring-black disabled:bg-neutral-100";

  const vouchersChanged = (next: string[]) => {
    setCodes(next);
    setVoucherRevision((r) => r + 1);
  };

  const summary = (
    <OrderSummary
      quote={current}
      codes={codes}
      onCodes={vouchersChanged}
      wallet={wallet ? <VoucherWallet wallet={wallet} codes={codes} onApplied={() => setVoucherRevision((r) => r + 1)} /> : null}
    />
  );

  return (
    <form
      className="grid min-h-[calc(100vh-4.5rem)] lg:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <button
        type="button"
        className="flex items-center justify-between gap-3 border-b border-neutral-200 bg-neutral-100 px-4 py-4 text-sm lg:hidden"
        aria-expanded={summaryOpen}
        aria-controls="checkout-summary"
        onClick={() => setSummaryOpen((open) => !open)}
      >
        <span className="flex items-center gap-2 font-medium">
          <ShoppingBagIcon className="size-4" aria-hidden />
          {summaryOpen ? t("Ẩn tóm tắt đơn hàng") : t("Hiện tóm tắt đơn hàng")}
          <ChevronDownIcon className={clsx("size-4 transition-transform", summaryOpen && "rotate-180")} aria-hidden />
        </span>
        <span className="text-base font-semibold">{current.total.formatted}</span>
      </button>

      <div
        id="checkout-summary"
        className={clsx(
          "border-b border-neutral-200 bg-neutral-100 lg:col-start-2 lg:row-start-1 lg:block lg:border-b-0 lg:border-l",
          !summaryOpen && "hidden",
        )}
      >
        <div className="px-4 py-6 lg:sticky lg:top-0 lg:max-w-[30rem] lg:px-10 lg:py-12">{summary}</div>
      </div>

      <div className="bg-white lg:col-start-1 lg:row-start-1">
        <div className="ml-auto grid w-full max-w-[36rem] content-start gap-8 px-4 py-6 lg:px-10 lg:py-12">
          <FreeShippingProgress progress={extensionOf(current, "quote", "vani.promotion-rules")?.free_shipping_progress} />
          <fieldset className="grid gap-3">
            <legend className="mb-3 text-xl font-semibold">{t("Liên hệ")}</legend>
            <Field label={t("Họ tên")} error={issueFor("full_name")}>
              <input
                className={field}
                required
                maxLength={120}
                value={form.full_name}
                onChange={(e) => set("full_name", e.target.value)}
                autoComplete="name"
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t("Số điện thoại")} error={issueFor("phone")}>
                <input
                  className={field}
                  required
                  maxLength={20}
                  type="tel"
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  autoComplete="tel"
                  placeholder={international ? "+1 415 555 0100" : undefined}
                />
              </Field>
              <Field label={t("Email (không bắt buộc)")} error={issueFor("email")}>
                <input
                  className={field}
                  maxLength={190}
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  autoComplete="email"
                />
              </Field>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.marketing_email} onChange={(e) => set("marketing_email", e.target.checked)} />
              {t("Nhận ưu đãi và tin mới qua email")}
            </label>
          </fieldset>

          <fieldset className="grid gap-3">
            <legend className="mb-3 text-xl font-semibold">{t("Địa chỉ nhận hàng")}</legend>
            {countries.length > 1 ? (
              <Field label={t("Quốc gia")} error={issueFor("country_code")}>
                <select
                  className={field}
                  value={form.country_code}
                  disabled={pending}
                  onChange={(e) => changeCountry(e.target.value)}
                  autoComplete="country"
                >
                  {countries.map((option) => (
                    <option key={option.country} value={option.country}>
                      {option.label} ({option.currency})
                    </option>
                  ))}
                </select>
              </Field>
            ) : null}
            {international ? (
              <div className="grid gap-3 sm:grid-cols-3">
                {(
                  [
                    ["city", t("Thành phố"), 120, "address-level2", true],
                    ["region", t("Bang/Vùng"), 120, "address-level1", destination?.region_required ?? false],
                    ["postal_code", t("Mã bưu chính"), 16, "postal-code", destination?.postal_code_required ?? false],
                  ] as const
                ).map(([name, label, maxLength, autoComplete, required]) => (
                  <Field key={name} label={required ? label : t("{label} (không bắt buộc)", { label })} error={issueFor(name)}>
                    <input
                      className={field}
                      required={required}
                      maxLength={maxLength}
                      value={form[name]}
                      onChange={(e) => set(name, e.target.value)}
                      autoComplete={autoComplete}
                    />
                  </Field>
                ))}
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label={t("Tỉnh/Thành phố")} error={issueFor("province_code")}>
                  <select
                    className={field}
                    required
                    value={form.province_code}
                    onChange={(e) => setForm((f) => ({ ...f, province_code: e.target.value, ward_code: "" }))}
                  >
                    <option value="">{t("Chọn tỉnh/thành")}</option>
                    {provinces.map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label={t("Phường/Xã")} error={issueFor("ward_code")}>
                  <select
                    className={field}
                    required
                    value={form.ward_code}
                    onChange={(e) => set("ward_code", e.target.value)}
                    disabled={!wards.length}
                  >
                    <option value="">{t("Chọn phường/xã")}</option>
                    {wards.map((w) => (
                      <option key={w.code} value={w.code}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            )}
            <Field label={t("Số nhà, đường")} error={issueFor("street_line")}>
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

          <fieldset>
            <legend className="mb-3 text-xl font-semibold">{t("Phương thức vận chuyển")}</legend>
            {current.shipping_options.length === 0 ? (
              <p className="rounded-md bg-neutral-100 p-4 text-sm text-neutral-600">{t("Nhập địa chỉ để xem cách giao.")}</p>
            ) : (
              <Choices>
                {current.shipping_options.map((option) => (
                  <Choice key={option.code} checked={form.shipping_method === option.code}>
                    <input
                      type="radio"
                      name="shipping_method"
                      value={option.code}
                      checked={form.shipping_method === option.code}
                      onChange={() => set("shipping_method", option.code)}
                      className="accent-black"
                    />
                    <span className="flex-1">{option.label}</span>
                    <span className="font-medium">{option.fee.formatted}</span>
                  </Choice>
                ))}
              </Choices>
            )}
            {issueFor("shipping_method") ? <p className="mt-2 text-sm text-red-600">{issueFor("shipping_method")}</p> : null}
          </fieldset>

          <fieldset>
            <legend className="mb-1 text-xl font-semibold">{t("Thanh toán|trả tiền")}</legend>
            <p className="mb-3 text-sm text-neutral-500">{t("Mọi giao dịch đều được bảo mật.")}</p>
            {current.payment_methods.length === 0 ? (
              <p className="rounded-md bg-neutral-100 p-4 text-sm text-neutral-600">
                {t("Cửa hàng chưa có phương thức thanh toán nào cho nơi giao này.")}
              </p>
            ) : null}
            <Choices>
              {current.payment_methods.map((method) => (
                <Choice key={method.code} checked={form.payment_method === method.code}>
                  <input
                    type="radio"
                    name="payment_method"
                    value={method.code}
                    checked={form.payment_method === method.code}
                    onChange={() => set("payment_method", method.code)}
                    className="accent-black"
                  />
                  <span className="flex-1">{method.label}</span>
                </Choice>
              ))}
            </Choices>
            {issueFor("payment_method") ? <p className="mt-2 text-sm text-red-600">{issueFor("payment_method")}</p> : null}
          </fieldset>

          <ExtraFields
            fields={current.extra_fields}
            values={extra}
            onChange={(f, value) => setExtra((all) => ({ ...all, [f.plugin]: { ...all[f.plugin], [f.key]: value } }))}
            errorFor={(name) => issues.find((i) => i.field === name)?.message}
          />

          <Field label={t("Ghi chú")} error={issueFor("note")}>
            <textarea className={field} rows={2} maxLength={500} value={form.note} onChange={(e) => set("note", e.target.value)} />
          </Field>

          {current.rejected_vouchers.length ? (
            <p className="text-sm text-amber-700">
              {t("Mã không dùng được:")} {current.rejected_vouchers.map((v) => v.code).join(", ")}
            </p>
          ) : null}
          {message ? (
            <p role="alert" className="text-sm text-red-600">
              {message}
            </p>
          ) : null}

          <div className="flex flex-col-reverse items-center gap-4 border-t border-neutral-200 pt-6 sm:flex-row sm:justify-between">
            <Link href="/gio-hang" className="flex items-center gap-1 text-sm hover:underline">
              <ChevronLeftIcon className="size-4" aria-hidden />
              {t("Quay lại giỏ hàng")}
            </Link>
            <button
              type="submit"
              disabled={pending || !current.cart_ready}
              className="w-full rounded-md bg-black px-8 py-4 font-medium text-white hover:bg-neutral-800 disabled:opacity-50 sm:w-auto"
            >
              {pending ? t("Đang đặt hàng…") : t("Đặt hàng")}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

/** Tóm tắt đơn: dòng (ảnh + huy hiệu số lượng + phân loại), mã giảm giá của giỏ, ví voucher, các số tiền. */
function OrderSummary({
  quote,
  codes,
  onCodes,
  wallet,
}: {
  quote: Quote;
  codes: string[];
  onCodes: (codes: string[]) => void;
  wallet: React.ReactNode;
}) {
  const t = useT();
  const [code, setCode] = useState("");
  const [voucherMessage, setVoucherMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();

  // Ô mã nằm trong form đặt hàng: Enter/nút "Áp dụng" chỉ áp mã, không đặt hàng.
  const apply = (next: string[]) =>
    start(async () => {
      const result = await applyVouchers(next);
      if (!result.ok) {
        setVoucherMessage(result.message);
        return;
      }
      notifyCartChanged(result.itemCount);
      const rejected = result.rejected ?? [];
      setVoucherMessage(rejected.length ? rejected.map((r) => `${r.code}: ${r.reason}`).join("; ") : null);
      onCodes(next.filter((c) => !rejected.some((r) => r.code === c)));
      setCode("");
    });

  return (
    <section className="grid gap-5 text-sm" aria-label={t("Tóm tắt đơn hàng")}>
      <ul className="grid gap-4">
        {quote.lines.map((line) => (
          <li key={line.variant_id} className="flex items-center gap-4">
            <span className="relative shrink-0">
              {line.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={line.image_url}
                  alt=""
                  width={64}
                  height={64}
                  className="size-16 rounded-lg border border-neutral-200 bg-white object-cover"
                />
              ) : (
                <span className="block size-16 rounded-lg border border-neutral-200 bg-white" aria-hidden />
              )}
              <span
                className="absolute -top-2 -right-2 min-w-5 rounded-full bg-neutral-600 px-1.5 text-center text-xs leading-5 font-medium text-white"
                aria-label={t("Số lượng {quantity}", { quantity: line.quantity })}
              >
                {line.quantity}
              </span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{line.name}</span>
              {line.variant_label ? <span className="block text-xs text-neutral-500">{line.variant_label}</span> : null}
              <LineComponents items={line.components} />
            </span>
            <span className="shrink-0">{line.total.formatted}</span>
          </li>
        ))}
      </ul>

      <div className="grid gap-2 border-t border-neutral-200 pt-5">
        <div className="flex gap-3">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              if (code.trim()) apply([...codes, code]);
            }}
            placeholder={t("Mã giảm giá")}
            aria-label={t("Mã giảm giá")}
            maxLength={64}
            className="min-w-0 flex-1 rounded-md border border-neutral-300 bg-white px-3 py-2.5 outline-none focus:border-black focus:ring-1 focus:ring-black"
          />
          <button
            type="button"
            disabled={!code.trim() || pending}
            onClick={() => apply([...codes, code])}
            className="rounded-md border border-neutral-300 bg-white px-4 font-medium disabled:opacity-50"
          >
            {t("Áp dụng")}
          </button>
        </div>
        {codes.length ? (
          <ul className="flex flex-wrap gap-2">
            {codes.map((applied) => (
              <li key={applied} className="flex items-center gap-1 rounded bg-neutral-200 px-2 py-1 text-xs font-medium">
                {applied}
                <button
                  type="button"
                  aria-label={t("Bỏ mã {code}", { code: applied })}
                  onClick={() => apply(codes.filter((c) => c !== applied))}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {voucherMessage ? (
          <p role="alert" className="text-amber-700">
            {voucherMessage}
          </p>
        ) : null}
        {wallet}
      </div>

      <dl className="grid grid-cols-[1fr_auto] gap-2 border-t border-neutral-200 pt-5">
        <dt>{t("Tạm tính")}</dt>
        <dd className="text-right">{quote.subtotal.formatted}</dd>
        {quote.adjustments.map((a) => (
          <Fragment key={`${a.type}:${a.code}`}>
            <Row label={a.label} value={a.amount.formatted} />
            {/* Vì sao giảm như vậy (VaniShop 0.5.199): bị giới hạn theo mức giảm tối đa, mã thay khuyến mãi khác. */}
            {a.note ? (
              <dd className="col-span-2 -mt-1 text-xs text-neutral-500" data-pricing-note>
                {a.note}
              </dd>
            ) : null}
          </Fragment>
        ))}
        {(quote.skipped_promotions ?? []).map((skipped) => (
          <dd key={`skipped:${skipped.name}`} className="col-span-2 text-xs text-neutral-500" data-pricing-note>
            {skipped.message}
          </dd>
        ))}
        <dt>{t("Phí giao")}</dt>
        <dd className="text-right">{quote.shipping_fee?.formatted ?? t("Nhập địa chỉ")}</dd>
        <dt className="pt-3 text-lg font-semibold">{t("Tổng")}</dt>
        <dd className="flex items-baseline justify-end gap-2 pt-3">
          <span className="text-xs text-neutral-500">{quote.total.currency}</span>
          <span className="text-lg font-semibold" data-total={quote.total.amount}>
            {quote.total.formatted}
          </span>
        </dd>
      </dl>
      <PromotionHints hints={quote.promotion_hints} />
      {quote.import_duties_excluded ? <ImportDuties /> : null}
    </section>
  );
}

function Choices({ children }: { children: React.ReactNode }) {
  return <div className="overflow-hidden rounded-md border border-neutral-300 bg-white">{children}</div>;
}

function Choice({ checked, children }: { checked: boolean; children: React.ReactNode }) {
  return (
    <label
      className={clsx(
        "flex min-h-14 cursor-pointer items-center gap-3 border-neutral-300 px-4 py-3 text-sm [&+&]:border-t",
        checked && "relative bg-neutral-50 outline outline-1 -outline-offset-1 outline-black",
      )}
    >
      {children}
    </label>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1 text-sm text-neutral-600">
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

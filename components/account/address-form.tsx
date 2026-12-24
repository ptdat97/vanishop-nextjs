"use client";

import { useHref, useT } from "lib/i18n/client";
import { saveAddressAction } from "app/actions/account";
import type { Address } from "lib/vanishop/account";
import type { Division } from "lib/vanishop/checkout";
import type { ShipTo } from "lib/vanishop/market";
import { useEffect, useState } from "react";
import { ActionForm, FieldError, Input } from "./form";

/**
 * Thêm/sửa địa chỉ trong sổ: tỉnh/phường theo danh mục địa giới của VaniShop (tên lấy theo mã ở server); nước khác dùng thành
 * phố, bang/vùng, mã bưu chính.
 */
export function AddressForm({ address, provinces, shipTo }: { address: Address | null; provinces: Division[]; shipTo: ShipTo }) {
  const href = useHref();
  const t = useT();
  const [country, setCountry] = useState(address?.country_code ?? shipTo.current?.country ?? "");
  // Địa chỉ cũ ở nước đã ngừng giao vẫn phải hiện đúng nước của nó.
  const countries = shipTo.options.some((option) => option.country === country)
    ? shipTo.options
    : [...shipTo.options, { country, label: country }];
  const format = shipTo.options.find((option) => option.country === country) ?? {
    international: Boolean(address?.city),
    region_required: false,
    postal_code_required: false,
  };
  const [province, setProvince] = useState(address?.province_code ?? "");
  const [wards, setWards] = useState<Division[]>([]);

  useEffect(() => {
    setWards([]);
    if (!province) return;
    fetch(href(`/api/address/provinces/${encodeURIComponent(province)}/wards`))
      .then((r) => r.json() as Promise<{ data: Division[] }>)
      .then((body) => setWards(body.data ?? []))
      .catch(() => undefined);
  }, [province, href]);

  return (
    <ActionForm action={saveAddressAction} submit={t("Lưu địa chỉ")}>
      {address ? <input type="hidden" name="id" value={address.id} /> : null}
      <Input name="label" label={t("Tên gợi nhớ (không bắt buộc)")} defaultValue={address?.label} maxLength={32} />
      <Input name="full_name" label={t("Họ tên người nhận")} defaultValue={address?.full_name} required maxLength={120} />
      <Input name="phone" label={t("Số điện thoại")} type="tel" defaultValue={address?.phone} required />
      {countries.length > 1 ? (
        <label className="grid gap-1 text-sm">
          {t("Quốc gia")}
          <select
            name="country_code"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            autoComplete="country"
            className="rounded border px-3 py-2"
          >
            {countries.map((option) => (
              <option key={option.country} value={option.country}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldError name="country_code" />
        </label>
      ) : (
        <input type="hidden" name="country_code" value={country} />
      )}
      {format.international ? (
        <>
          <Input name="city" label={t("Thành phố")} defaultValue={address?.city} required maxLength={120} autoComplete="address-level2" />
          <Input
            name="region"
            label={format.region_required ? t("Bang/Vùng") : t("Bang/Vùng (không bắt buộc)")}
            required={format.region_required}
            defaultValue={address?.region}
            maxLength={120}
            autoComplete="address-level1"
          />
          <Input
            name="postal_code"
            label={format.postal_code_required ? t("Mã bưu chính") : t("Mã bưu chính (không bắt buộc)")}
            required={format.postal_code_required}
            defaultValue={address?.postal_code}
            maxLength={16}
            autoComplete="postal-code"
          />
        </>
      ) : (
        <>
          <label className="grid gap-1 text-sm">
            {t("Tỉnh/Thành phố")}
            <select
              name="province_code"
              required
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="rounded border px-3 py-2"
            >
              <option value="">{t("Chọn tỉnh/thành")}</option>
              {provinces.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.name}
                </option>
              ))}
            </select>
            <FieldError name="province_code" />
          </label>
          <label className="grid gap-1 text-sm">
            {t("Phường/Xã")}
            <select
              key={`${province}:${wards.length}`}
              name="ward_code"
              required
              defaultValue={province === address?.province_code ? address.ward_code : ""}
              disabled={!wards.length}
              className="rounded border px-3 py-2"
            >
              <option value="">{t("Chọn phường/xã")}</option>
              {wards.map((w) => (
                <option key={w.code} value={w.code}>
                  {w.name}
                </option>
              ))}
            </select>
            <FieldError name="ward_code" />
          </label>
        </>
      )}
      <Input name="street_line" label={t("Số nhà, đường")} defaultValue={address?.street_line} required maxLength={255} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_default" value="1" defaultChecked={address?.is_default ?? false} />
        {t("Đặt làm địa chỉ mặc định")}
      </label>
    </ActionForm>
  );
}

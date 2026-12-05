"use client";

import { saveAddressAction } from "app/actions/account";
import type { Address } from "lib/vanishop/account";
import type { Division } from "lib/vanishop/checkout";
import { useEffect, useState } from "react";
import { ActionForm, FieldError, Input } from "./form";

/** Thêm/sửa địa chỉ trong sổ: tỉnh/phường theo danh mục địa giới của VaniShop (tên lấy theo mã ở server). */
export function AddressForm({ address, provinces }: { address: Address | null; provinces: Division[] }) {
  const [province, setProvince] = useState(address?.province_code ?? "");
  const [wards, setWards] = useState<Division[]>([]);

  useEffect(() => {
    setWards([]);
    if (!province) return;
    fetch(`/api/address/provinces/${encodeURIComponent(province)}/wards`)
      .then((r) => r.json() as Promise<{ data: Division[] }>)
      .then((body) => setWards(body.data ?? []))
      .catch(() => undefined);
  }, [province]);

  return (
    <ActionForm action={saveAddressAction} submit="Lưu địa chỉ">
      {address ? <input type="hidden" name="id" value={address.id} /> : null}
      <Input name="label" label="Tên gợi nhớ (không bắt buộc)" defaultValue={address?.label} maxLength={32} />
      <Input name="full_name" label="Họ tên người nhận" defaultValue={address?.full_name} required maxLength={120} />
      <Input name="phone" label="Số điện thoại" type="tel" defaultValue={address?.phone} required />
      <label className="grid gap-1 text-sm">
        Tỉnh/Thành phố
        <select
          name="province_code"
          required
          value={province}
          onChange={(e) => setProvince(e.target.value)}
          className="rounded border px-3 py-2"
        >
          <option value="">Chọn tỉnh/thành</option>
          {provinces.map((p) => (
            <option key={p.code} value={p.code}>
              {p.name}
            </option>
          ))}
        </select>
        <FieldError name="province_code" />
      </label>
      <label className="grid gap-1 text-sm">
        Phường/Xã
        <select
          key={`${province}:${wards.length}`}
          name="ward_code"
          required
          defaultValue={province === address?.province_code ? address.ward_code : ""}
          disabled={!wards.length}
          className="rounded border px-3 py-2"
        >
          <option value="">Chọn phường/xã</option>
          {wards.map((w) => (
            <option key={w.code} value={w.code}>
              {w.name}
            </option>
          ))}
        </select>
        <FieldError name="ward_code" />
      </label>
      <Input name="street_line" label="Số nhà, đường" defaultValue={address?.street_line} required maxLength={255} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_default" value="1" defaultChecked={address?.is_default ?? false} />
        Đặt làm địa chỉ mặc định
      </label>
    </ActionForm>
  );
}

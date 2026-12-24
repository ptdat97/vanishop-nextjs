/** Địa chỉ của đơn (`order.v1`) và ô nhập của checkout / sổ địa chỉ. */
type AddressParts = {
  street_line: string;
  ward_name: string;
  province_name: string;
  city?: string;
  region?: string;
  postal_code?: string;
  country_code: string;
};

/** Địa chỉ một dòng của đơn. Đơn giao ra nước ngoài (có `city`, ADR-061 §6) có thêm tên nước. */
export function orderAddressLine(address: AddressParts, locale: string): string {
  const { street_line, ward_name, province_name, city, region, postal_code, country_code } = address;
  const country = city ? new Intl.DisplayNames([locale], { type: "region" }).of(country_code) : null;
  return [street_line, ward_name, province_name, city, [region, postal_code].filter(Boolean).join(" "), country].filter(Boolean).join(", ");
}

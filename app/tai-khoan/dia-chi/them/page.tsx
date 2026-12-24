import { AddressForm } from "components/account/address-form";
import { AccountNav } from "components/account/nav";
import { requireMe } from "lib/vanishop/account";
import { getProvinces } from "lib/vanishop/checkout";
import { getShipTo } from "lib/vanishop/market";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Thêm địa chỉ" };

export default async function NewAddressPage() {
  await requireMe("/tai-khoan/dia-chi/them");
  return (
    <>
      <AccountNav />
      <h1 className="mb-6 text-2xl font-semibold">Thêm địa chỉ</h1>
      <AddressForm address={null} provinces={await getProvinces()} shipTo={await getShipTo()} />
    </>
  );
}

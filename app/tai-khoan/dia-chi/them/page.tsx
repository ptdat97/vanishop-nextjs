import { getT } from "lib/i18n/server";
import { AddressForm } from "components/account/address-form";
import { AccountNav } from "components/account/nav";
import { requireMe } from "lib/vanishop/account";
import { getProvinces } from "lib/vanishop/checkout";
import { getShipTo } from "lib/vanishop/market";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Thêm địa chỉ") };
}

export default async function NewAddressPage() {
  const t = await getT();
  await requireMe("/tai-khoan/dia-chi/them");
  return (
    <>
      <AccountNav />
      <h1 className="mb-6 text-2xl font-semibold">{t("Thêm địa chỉ")}</h1>
      <AddressForm address={null} provinces={await getProvinces()} shipTo={await getShipTo()} />
    </>
  );
}

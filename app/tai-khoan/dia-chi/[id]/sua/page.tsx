import { getT } from "lib/i18n/server";
import { AddressForm } from "components/account/address-form";
import { AccountNav } from "components/account/nav";
import { getAddresses, requireMe } from "lib/vanishop/account";
import { getProvinces } from "lib/vanishop/checkout";
import { getShipTo } from "lib/vanishop/market";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Sửa địa chỉ") };
}

type Props = { params: Promise<{ id: string }> };

export default async function EditAddressPage({ params }: Props) {
  const t = await getT();
  const { id } = await params;
  await requireMe(`/tai-khoan/dia-chi/${id}/sua`);
  const address = (await getAddresses()).find((a) => String(a.id) === id);
  if (!address) notFound();
  return (
    <>
      <AccountNav />
      <h1 className="mb-6 text-2xl font-semibold">{t("Sửa địa chỉ")}</h1>
      <AddressForm address={address} provinces={await getProvinces()} shipTo={await getShipTo()} />
    </>
  );
}

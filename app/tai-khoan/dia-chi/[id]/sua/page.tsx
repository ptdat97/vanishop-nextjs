import { AddressForm } from "components/account/address-form";
import { AccountNav } from "components/account/nav";
import { getAddresses, requireMe } from "lib/vanishop/account";
import { getProvinces } from "lib/vanishop/checkout";
import { getShipTo } from "lib/vanishop/market";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Sửa địa chỉ" };

type Props = { params: Promise<{ id: string }> };

export default async function EditAddressPage({ params }: Props) {
  const { id } = await params;
  await requireMe(`/tai-khoan/dia-chi/${id}/sua`);
  const address = (await getAddresses()).find((a) => String(a.id) === id);
  if (!address) notFound();
  return (
    <>
      <AccountNav />
      <h1 className="mb-6 text-2xl font-semibold">Sửa địa chỉ</h1>
      <AddressForm address={address} provinces={await getProvinces()} shipTo={await getShipTo()} />
    </>
  );
}

import { getT } from "lib/i18n/server";
import { AddressActions } from "components/account/address-actions";
import { AccountNav } from "components/account/nav";
import { getAddresses, requireMe } from "lib/vanishop/account";
import type { Metadata } from "next";
import Link from "components/link";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Sổ địa chỉ") };
}

export default async function AddressesPage() {
  const t = await getT();
  await requireMe("/tai-khoan/dia-chi");
  const addresses = await getAddresses();
  return (
    <>
      <AccountNav />
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t("Sổ địa chỉ")}</h1>
        <Link href="/tai-khoan/dia-chi/them" className="rounded-full border px-4 py-2 text-sm">
          {t("Thêm địa chỉ")}
        </Link>
      </div>
      {addresses.length ? (
        <ul className="grid gap-3">
          {addresses.map((a) => (
            <li key={a.id} className="grid gap-1 rounded border p-4 text-sm">
              <p className="font-medium">
                {a.label ?? a.full_name}
                {a.is_default ? <span className="ml-2 rounded bg-neutral-100 px-1.5 text-xs">{t("Mặc định|địa chỉ")}</span> : null}
              </p>
              <p>
                {a.full_name} · {a.phone}
              </p>
              <p className="text-neutral-600">{a.formatted}</p>
              <div className="flex gap-3">
                <Link href={`/tai-khoan/dia-chi/${a.id}/sua`} className="text-sm underline">
                  {t("Sửa")}
                </Link>
                <AddressActions id={a.id} isDefault={a.is_default} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-neutral-600">{t("Chưa có địa chỉ nào.")}</p>
      )}
    </>
  );
}

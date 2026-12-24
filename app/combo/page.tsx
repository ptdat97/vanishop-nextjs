import { pageAlternates } from "lib/i18n/metadata";
import { getT } from "lib/i18n/server";
import { BundleCard } from "components/content/bundle-card";
import { pageParam } from "lib/catalog/page-param";
import { getBundles } from "lib/vanishop/content";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { searchParams: Promise<{ page?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const t = await getT();
  return { title: t("Combo"), ...(await pageAlternates("/combo", pageParam((await searchParams).page))) };
}

/** Combo (plugin `vani.bundles`): `GET /x/vani-bundles/bundles`; chọn phân loại từng món rồi thêm cả bộ. */
export default async function BundlesPage({ searchParams }: Props) {
  const t = await getT();
  const page = pageParam((await searchParams).page);
  const list = await getBundles(page);
  if (!list) notFound();
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-8 text-2xl font-semibold">{t("Combo")}</h1>
      {list.data.length === 0 ? <p className="text-neutral-600">{t("Hiện chưa có combo.")}</p> : null}
      <div className="grid gap-8">
        {list.data.map((bundle) => (
          <BundleCard key={bundle.id} bundle={bundle} />
        ))}
      </div>
    </div>
  );
}

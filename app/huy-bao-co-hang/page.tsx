import { getT } from "lib/i18n/server";
import { unsubscribeWaitingAction } from "app/actions/back-in-stock";
import { ActionForm } from "components/account/form";
import type { SearchParams } from "lib/catalog/listing-params";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Huỷ báo có hàng"), robots: { index: false, follow: false }, referrer: "same-origin" };
}

/** Link huỷ trong tin báo có hàng (`/huy-bao-co-hang?token=…`). Mở link chỉ hỏi lại; bấm nút mới huỷ — như trang Blade. */
export default async function UnsubscribeWaitingPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const t = await getT();
  const { token } = await searchParams;
  return (
    <div className="mx-auto grid max-w-sm gap-6 py-10">
      <h1 className="text-2xl font-semibold">{t("Huỷ báo có hàng")}</h1>
      <p className="text-sm text-neutral-600">{t("Bạn không muốn nhận tin khi sản phẩm này có hàng lại?")}</p>
      <ActionForm action={unsubscribeWaitingAction} submit={t("Huỷ nhận tin")}>
        <input type="hidden" name="token" value={typeof token === "string" ? token : ""} />
      </ActionForm>
    </div>
  );
}

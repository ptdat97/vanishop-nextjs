import { getT } from "lib/i18n/server";
import { unsubscribeAction } from "app/actions/auth";
import { ActionForm } from "components/account/form";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Huỷ nhận ưu đãi"), robots: { index: false, follow: false } };
}
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ token: string }> };

/**
 * Link huỷ nhận tin trong email marketing (`VANI_CUSTOMER_UNSUBSCRIBE_URL=<storefront>/huy-nhan-tin/{token}`, G34). Mở link
 * chỉ hỏi lại; bấm nút mới gọi `POST /auth/unsubscribe` — như trang Blade.
 */
export default async function UnsubscribePage({ params }: Props) {
  const t = await getT();
  const { token } = await params;
  return (
    <div className="mx-auto grid max-w-sm gap-6 py-10">
      <h1 className="text-2xl font-semibold">{t("Huỷ nhận ưu đãi")}</h1>
      <p className="text-sm text-neutral-600">{t("Bạn sẽ không nhận tin ưu đãi qua kênh này nữa. Tin về đơn hàng vẫn được gửi.")}</p>
      <ActionForm action={unsubscribeAction} submit={t("Huỷ nhận ưu đãi")}>
        <input type="hidden" name="token" value={decodeURIComponent(token)} />
      </ActionForm>
    </div>
  );
}

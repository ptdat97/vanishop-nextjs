import { getT } from "lib/i18n/server";
import { verifyOtpAction } from "app/actions/auth";
import { ActionForm, Input } from "components/account/form";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Nhập mã xác minh") };
}

type Props = { searchParams: Promise<{ sdt?: string; "khach-cu"?: string }> };

/** Cửa hàng xác minh đăng ký bằng mã OTP gửi tới SĐT. */
export default async function OtpPage({ searchParams }: Props) {
  const t = await getT();
  const query = await searchParams;
  const phone = query.sdt ?? "";
  return (
    <div className="mx-auto grid max-w-sm gap-6">
      <h1 className="text-2xl font-semibold">{t("Nhập mã xác minh")}</h1>
      <p className="text-sm text-neutral-600">{t("Mã đã gửi tới {phone}.", { phone: phone || t("số điện thoại của bạn") })}</p>
      {query["khach-cu"] === "1" ? (
        <p className="text-sm text-neutral-600">
          {t(
            "Số điện thoại này đã từng đặt hàng tại cửa hàng. Để bảo vệ lịch sử đơn, nhập mã để hoàn tất đăng ký — các đơn cũ sẽ được gắn vào tài khoản của bạn.",
          )}
        </p>
      ) : null}
      <ActionForm action={verifyOtpAction} submit={t("Xác minh")}>
        <Input name="phone" label={t("Số điện thoại")} type="tel" defaultValue={phone} required />
        <Input name="code" label={t("Mã")} autoComplete="one-time-code" required maxLength={10} />
      </ActionForm>
    </div>
  );
}

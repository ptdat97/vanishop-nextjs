import { getT, localHref } from "lib/i18n/server";
import { requestLoginOtpAction, verifyLoginOtpAction } from "app/actions/auth";
import { ActionForm, Input } from "components/account/form";
import { safeBack } from "lib/action-result";
import { getMe } from "lib/vanishop/account";
import { PHONE_OTP_LOGIN_PLUGIN } from "lib/vanishop/otp-login";
import { getStore, pluginSettings } from "lib/vanishop/store";
import type { Metadata } from "next";
import Link from "components/link";
import { notFound, redirect } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Nhập mã đăng nhập") };
}

type Props = { searchParams: Promise<{ "quay-lai"?: string; sdt?: string; kenh?: string; "het-han"?: string }> };

/** Đăng nhập OTP, bước 2: nhập mã; gửi lại mã bằng chính action bước 1. */
export default async function PhoneLoginCodePage({ searchParams }: Props) {
  const t = await getT();
  if (!pluginSettings(await getStore(), PHONE_OTP_LOGIN_PLUGIN)) notFound();
  const query = await searchParams;
  const back = safeBack(query["quay-lai"]);
  if (await getMe()) redirect(await localHref(back));
  const phone = query.sdt ?? "";
  const minutes = Math.max(1, Math.round(Number(query["het-han"] ?? 0) / 60));
  return (
    <div className="mx-auto grid max-w-sm gap-6" data-plugin={PHONE_OTP_LOGIN_PLUGIN}>
      <h1 className="text-2xl font-semibold">{t("Nhập mã đăng nhập")}</h1>
      <p role="status" className="text-sm text-neutral-600">
        {t("Đã gửi mã tới {phone}", { phone: phone || t("số điện thoại của bạn") })}
        {query.kenh ? t(" qua {channel}", { channel: query.kenh }) : ""}
        {query["het-han"] ? t(", hiệu lực khoảng {minutes} phút", { minutes }) : ""}.
      </p>
      <ActionForm action={verifyLoginOtpAction} submit={t("Đăng nhập")}>
        <input type="hidden" name="quay-lai" value={back} />
        <Input name="phone" label={t("Số điện thoại")} type="tel" autoComplete="tel" defaultValue={phone} required maxLength={20} />
        <Input name="code" label={t("Mã")} autoComplete="one-time-code" required maxLength={10} />
      </ActionForm>
      <ActionForm action={requestLoginOtpAction} submit={t("Gửi lại mã")} className="grid gap-2">
        <input type="hidden" name="quay-lai" value={back} />
        <input type="hidden" name="phone" value={phone} />
      </ActionForm>
      <p className="text-sm">
        <Link href={`/tai-khoan/dang-nhap/sdt?sdt=${encodeURIComponent(phone)}&quay-lai=${encodeURIComponent(back)}`} className="underline">
          {t("Đổi số điện thoại")}
        </Link>
      </p>
    </div>
  );
}

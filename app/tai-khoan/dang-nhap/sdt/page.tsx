import { getT, localHref } from "lib/i18n/server";
import { requestLoginOtpAction } from "app/actions/auth";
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
  return { title: t("Đăng nhập bằng số điện thoại") };
}

type Props = { searchParams: Promise<{ "quay-lai"?: string; sdt?: string }> };

/** Đăng nhập OTP (plugin `vani.phone-otp-login`), bước 1: nhập SĐT để nhận mã. Plugin tắt → 404. */
export default async function PhoneLoginPage({ searchParams }: Props) {
  const t = await getT();
  if (!pluginSettings(await getStore(), PHONE_OTP_LOGIN_PLUGIN)) notFound();
  const query = await searchParams;
  const back = safeBack(query["quay-lai"]);
  if (await getMe()) redirect(await localHref(back));
  return (
    <div className="mx-auto grid max-w-sm gap-6" data-plugin={PHONE_OTP_LOGIN_PLUGIN}>
      <h1 className="text-2xl font-semibold">{t("Đăng nhập bằng số điện thoại")}</h1>
      <p className="text-sm text-neutral-600">{t("Nhận mã một lần qua SĐT. Số chưa có tài khoản sẽ được tạo tài khoản mới.")}</p>
      <ActionForm action={requestLoginOtpAction} submit={t("Gửi mã")}>
        <input type="hidden" name="quay-lai" value={back} />
        <Input name="phone" label={t("Số điện thoại")} type="tel" autoComplete="tel" defaultValue={query.sdt} required maxLength={20} />
      </ActionForm>
      <p className="text-sm">
        <Link href={`/tai-khoan/dang-nhap?quay-lai=${encodeURIComponent(back)}`} className="underline">
          {t("Đăng nhập bằng email")}
        </Link>
      </p>
    </div>
  );
}

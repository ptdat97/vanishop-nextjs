import { requestLoginOtpAction } from "app/actions/auth";
import { ActionForm, Input } from "components/account/form";
import { OtpCartNotice } from "components/account/otp-cart-notice";
import { safeBack } from "lib/action-result";
import { getMe } from "lib/vanishop/account";
import { PHONE_OTP_LOGIN_PLUGIN } from "lib/vanishop/otp-login";
import { getStore, pluginSettings } from "lib/vanishop/store";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

export const metadata: Metadata = { title: "Đăng nhập bằng số điện thoại" };

type Props = { searchParams: Promise<{ "quay-lai"?: string; sdt?: string }> };

/** Đăng nhập OTP (plugin `vani.phone-otp-login`), bước 1: nhập SĐT để nhận mã. Plugin tắt → 404. */
export default async function PhoneLoginPage({ searchParams }: Props) {
  if (!pluginSettings(await getStore(), PHONE_OTP_LOGIN_PLUGIN)) notFound();
  const query = await searchParams;
  const back = safeBack(query["quay-lai"]);
  if (await getMe()) redirect(back);
  return (
    <div className="mx-auto grid max-w-sm gap-6" data-plugin={PHONE_OTP_LOGIN_PLUGIN}>
      <h1 className="text-2xl font-semibold">Đăng nhập bằng số điện thoại</h1>
      <p className="text-sm text-neutral-600">Nhận mã một lần qua SĐT. Số chưa có tài khoản sẽ được tạo tài khoản mới.</p>
      <OtpCartNotice />
      <ActionForm action={requestLoginOtpAction} submit="Gửi mã">
        <input type="hidden" name="quay-lai" value={back} />
        <Input name="phone" label="Số điện thoại" type="tel" autoComplete="tel" defaultValue={query.sdt} required maxLength={20} />
      </ActionForm>
      <p className="text-sm">
        <Link href={`/tai-khoan/dang-nhap?quay-lai=${encodeURIComponent(back)}`} className="underline">
          Đăng nhập bằng email
        </Link>
      </p>
    </div>
  );
}

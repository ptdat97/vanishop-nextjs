import { loginAction, startSocialAction } from "app/actions/auth";
import { ActionForm, Input } from "components/account/form";
import { safeBack } from "lib/action-result";
import { getMe } from "lib/vanishop/account";
import { PHONE_OTP_LOGIN_PLUGIN } from "lib/vanishop/otp-login";
import { getSocialProviders } from "lib/vanishop/social";
import { getStore, pluginSettings } from "lib/vanishop/store";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Đăng nhập" };

type Props = { searchParams: Promise<{ "quay-lai"?: string; "da-doi-mat-khau"?: string; "loi-mxh"?: string }> };

/** Đăng nhập bằng email + mật khẩu; giỏ vãng lai được gộp vào tài khoản. */
export default async function LoginPage({ searchParams }: Props) {
  const query = await searchParams;
  const back = safeBack(query["quay-lai"]);
  if (await getMe()) redirect(back);
  const phoneLogin = pluginSettings(await getStore(), PHONE_OTP_LOGIN_PLUGIN) !== null;
  const providers = await getSocialProviders();
  return (
    <div className="mx-auto grid max-w-sm gap-6">
      <h1 className="text-2xl font-semibold">Đăng nhập</h1>
      {query["da-doi-mat-khau"] ? (
        <p role="status" className="rounded bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Đã đặt mật khẩu mới. Vui lòng đăng nhập lại.
        </p>
      ) : null}
      {query["loi-mxh"] ? (
        <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          Không đăng nhập được bằng tài khoản mạng xã hội. Vui lòng thử lại.
        </p>
      ) : null}
      <ActionForm action={loginAction} submit="Đăng nhập">
        <input type="hidden" name="quay-lai" value={back} />
        <Input name="email" label="Email" type="email" autoComplete="email" required />
        <Input name="password" label="Mật khẩu" type="password" autoComplete="current-password" required />
      </ActionForm>
      {phoneLogin ? (
        <Link
          href={`/tai-khoan/dang-nhap/sdt?quay-lai=${encodeURIComponent(back)}`}
          className="rounded-full border px-6 py-2.5 text-center text-sm"
          data-plugin={PHONE_OTP_LOGIN_PLUGIN}
        >
          Đăng nhập bằng số điện thoại
        </Link>
      ) : null}
      {providers.map((provider) => (
        <ActionForm key={provider.code} action={startSocialAction} submit={`Tiếp tục với ${provider.label}`} className="grid">
          <input type="hidden" name="provider" value={provider.code} />
          <input type="hidden" name="quay-lai" value={back} />
        </ActionForm>
      ))}
      <p className="flex justify-between text-sm">
        <Link href="/tai-khoan/quen-mat-khau" className="underline">
          Quên mật khẩu?
        </Link>
        <Link href={`/tai-khoan/dang-ky?quay-lai=${encodeURIComponent(back)}`} className="underline">
          Tạo tài khoản
        </Link>
      </p>
    </div>
  );
}

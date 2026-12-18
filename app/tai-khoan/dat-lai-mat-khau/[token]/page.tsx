import { resetPasswordAction } from "app/actions/auth";
import { ActionForm, Input, LinkEmail } from "components/account/form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Đặt lại mật khẩu" };

type Props = { params: Promise<{ token: string }>; searchParams: Promise<{ email?: string | string[] }> };

/** Link trong email quên mật khẩu (`VANI_CUSTOMER_RESET_URL`, có `?email=`). Đặt xong thì mọi phiên bị thu hồi. */
export default async function ResetPasswordPage({ params, searchParams }: Props) {
  const { token } = await params;
  const { email } = await searchParams;
  return (
    <div className="mx-auto grid max-w-sm gap-6">
      <h1 className="text-2xl font-semibold">Đặt lại mật khẩu</h1>
      <ActionForm action={resetPasswordAction} submit="Lưu mật khẩu mới">
        <input type="hidden" name="token" value={token} />
        <LinkEmail email={typeof email === "string" && email ? email : null} />
        <Input name="password" label="Mật khẩu mới" type="password" autoComplete="new-password" required hint="Ít nhất 8 ký tự." />
        <Input name="password_confirmation" label="Nhập lại mật khẩu" type="password" autoComplete="new-password" required />
      </ActionForm>
    </div>
  );
}

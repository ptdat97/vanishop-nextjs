import { resetPasswordAction } from "app/actions/auth";
import { ActionForm, Input } from "components/account/form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Đặt lại mật khẩu" };

type Props = { params: Promise<{ token: string }> };

/** Link trong email quên mật khẩu (`VANI_CUSTOMER_RESET_URL`). Đặt xong thì mọi phiên bị thu hồi. */
export default async function ResetPasswordPage({ params }: Props) {
  const { token } = await params;
  return (
    <div className="mx-auto grid max-w-sm gap-6">
      <h1 className="text-2xl font-semibold">Đặt lại mật khẩu</h1>
      <ActionForm action={resetPasswordAction} submit="Lưu mật khẩu mới">
        <input type="hidden" name="token" value={token} />
        <Input name="password" label="Mật khẩu mới" type="password" autoComplete="new-password" required hint="Ít nhất 8 ký tự." />
        <Input name="password_confirmation" label="Nhập lại mật khẩu" type="password" autoComplete="new-password" required />
      </ActionForm>
    </div>
  );
}

import { forgotPasswordAction } from "app/actions/auth";
import { ActionForm, Input } from "components/account/form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Quên mật khẩu" };

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto grid max-w-sm gap-6">
      <h1 className="text-2xl font-semibold">Quên mật khẩu</h1>
      <ActionForm action={forgotPasswordAction} submit="Gửi link đặt lại">
        <Input name="email" label="Email" type="email" autoComplete="email" required />
      </ActionForm>
    </div>
  );
}

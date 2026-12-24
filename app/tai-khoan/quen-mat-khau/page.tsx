import { getT } from "lib/i18n/server";
import { forgotPasswordAction } from "app/actions/auth";
import { ActionForm, Input } from "components/account/form";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Quên mật khẩu") };
}

export default async function ForgotPasswordPage() {
  const t = await getT();
  return (
    <div className="mx-auto grid max-w-sm gap-6">
      <h1 className="text-2xl font-semibold">{t("Quên mật khẩu")}</h1>
      <ActionForm action={forgotPasswordAction} submit={t("Gửi link đặt lại")}>
        <Input name="email" label={t("Email")} type="email" autoComplete="email" required />
      </ActionForm>
    </div>
  );
}

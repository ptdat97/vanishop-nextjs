import { verifyEmailAction } from "app/actions/auth";
import { ActionForm, LinkEmail } from "components/account/form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Xác minh email" };

type Props = { params: Promise<{ token: string }>; searchParams: Promise<{ email?: string | string[] }> };

/** Link xác minh email mới sau khi đổi trong hồ sơ (`VANI_CUSTOMER_VERIFY_EMAIL_URL`, có `?email=`). */
export default async function VerifyEmailPage({ params, searchParams }: Props) {
  const { token } = await params;
  const { email } = await searchParams;
  return (
    <div className="mx-auto grid max-w-sm gap-6">
      <h1 className="text-2xl font-semibold">Xác minh email</h1>
      <ActionForm action={verifyEmailAction} submit="Xác minh">
        <input type="hidden" name="token" value={token} />
        <LinkEmail email={typeof email === "string" && email ? email : null} />
      </ActionForm>
    </div>
  );
}

import { verifyEmailAction } from "app/actions/auth";
import { ActionForm } from "components/account/form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Xác minh email" };

type Props = { params: Promise<{ token: string }> };

/** Link xác minh email mới sau khi đổi trong hồ sơ (`VANI_CUSTOMER_VERIFY_EMAIL_URL`). */
export default async function VerifyEmailPage({ params }: Props) {
  const { token } = await params;
  return (
    <div className="mx-auto grid max-w-sm gap-6">
      <h1 className="text-2xl font-semibold">Xác minh email</h1>
      <ActionForm action={verifyEmailAction} submit="Xác minh">
        <input type="hidden" name="token" value={token} />
      </ActionForm>
    </div>
  );
}

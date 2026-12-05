import { verifyRegistrationAction } from "app/actions/auth";
import { ActionForm } from "components/account/form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Xác minh email" };

type Props = { params: Promise<{ token: string }> };

/**
 * Link trong email đăng ký (`VANI_CUSTOMER_VERIFY_URL` trỏ về đây). Xác minh bằng nút bấm (POST) chứ không tự chạy khi
 * mở trang: trình quét link của hộp thư không dùng mất token.
 */
export default async function VerifyRegistrationPage({ params }: Props) {
  const { token } = await params;
  return (
    <div className="mx-auto grid max-w-sm gap-6">
      <h1 className="text-2xl font-semibold">Xác minh email</h1>
      <ActionForm action={verifyRegistrationAction} submit="Hoàn tất đăng ký">
        <input type="hidden" name="token" value={token} />
      </ActionForm>
    </div>
  );
}

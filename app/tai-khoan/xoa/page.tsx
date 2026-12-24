import { getT } from "lib/i18n/server";
import { deleteAccountAction, sendDeletionCodeAction } from "app/actions/account";
import { ActionForm, Input } from "components/account/form";
import { AccountNav } from "components/account/nav";
import { deletionCheck, requireMe } from "lib/vanishop/account";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Xoá tài khoản") };
}

export default async function DeleteAccountPage() {
  const t = await getT();
  const me = await requireMe("/tai-khoan/xoa");
  const check = await deletionCheck();
  return (
    <>
      <AccountNav />
      <h1 className="mb-4 text-2xl font-semibold">{t("Xoá tài khoản")}</h1>
      {check.deletable ? (
        <div className="grid gap-6">
          <p className="text-sm text-neutral-600">
            {t("Xoá tài khoản sẽ xoá hồ sơ, sổ địa chỉ và đăng xuất mọi thiết bị. Không hoàn tác được.")}
          </p>
          {me.has_password ? null : (
            <ActionForm action={sendDeletionCodeAction} submit={t("Gửi mã xác nhận")} className="grid gap-2">
              <p className="text-sm">{t("Tài khoản chưa có mật khẩu: nhận mã một lần để xác nhận.")}</p>
            </ActionForm>
          )}
          <ActionForm action={deleteAccountAction} submit={t("Xoá vĩnh viễn")}>
            {me.has_password ? (
              <Input name="password" label={t("Nhập mật khẩu để xác nhận")} type="password" autoComplete="current-password" required />
            ) : (
              <Input name="code" label={t("Mã xác nhận")} autoComplete="one-time-code" required maxLength={10} />
            )}
          </ActionForm>
        </div>
      ) : (
        <div className="grid gap-2 text-sm">
          <p>{t("Chưa xoá được tài khoản vì:")}</p>
          <ul className="list-disc pl-5">
            {check.blockers.map((blocker) => (
              <li key={`${blocker.type}:${blocker.reference}`}>{blocker.label}</li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

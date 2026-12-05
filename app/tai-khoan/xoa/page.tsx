import { deleteAccountAction, sendDeletionCodeAction } from "app/actions/account";
import { ActionForm, Input } from "components/account/form";
import { AccountNav } from "components/account/nav";
import { deletionCheck, requireMe } from "lib/vanishop/account";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Xoá tài khoản" };

/** GAP-G27: `blockers[]` không có schema phần tử; VaniShop trả `{type, reference, label}`. */
function blockerLabel(blocker: unknown): string {
  return typeof blocker === "object" && blocker && "label" in blocker ? String((blocker as { label: unknown }).label) : String(blocker);
}

export default async function DeleteAccountPage() {
  const me = await requireMe("/tai-khoan/xoa");
  const check = await deletionCheck();
  return (
    <>
      <AccountNav />
      <h1 className="mb-4 text-2xl font-semibold">Xoá tài khoản</h1>
      {check.deletable ? (
        <div className="grid gap-6">
          <p className="text-sm text-neutral-600">Xoá tài khoản sẽ xoá hồ sơ, sổ địa chỉ và đăng xuất mọi thiết bị. Không hoàn tác được.</p>
          {me.has_password ? null : (
            <ActionForm action={sendDeletionCodeAction} submit="Gửi mã xác nhận" className="grid gap-2">
              <p className="text-sm">Tài khoản chưa có mật khẩu: nhận mã một lần để xác nhận.</p>
            </ActionForm>
          )}
          <ActionForm action={deleteAccountAction} submit="Xoá vĩnh viễn">
            {me.has_password ? (
              <Input name="password" label="Nhập mật khẩu để xác nhận" type="password" autoComplete="current-password" required />
            ) : (
              <Input name="code" label="Mã xác nhận" autoComplete="one-time-code" required maxLength={10} />
            )}
          </ActionForm>
        </div>
      ) : (
        <div className="grid gap-2 text-sm">
          <p>Chưa xoá được tài khoản vì:</p>
          <ul className="list-disc pl-5" data-gap="G27">
            {check.blockers.map((blocker, index) => (
              <li key={index}>{blockerLabel(blocker)}</li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

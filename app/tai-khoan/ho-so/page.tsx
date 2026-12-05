import { changePasswordAction, marketingAction, resendVerificationAction, updateProfileAction } from "app/actions/account";
import { ActionForm, FieldError, Input } from "components/account/form";
import { AccountNav } from "components/account/nav";
import { getConsents, requireMe } from "lib/vanishop/account";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Hồ sơ" };

export default async function ProfilePage() {
  const me = await requireMe("/tai-khoan/ho-so");
  const consents = await getConsents();
  const marketing = consents.find((c) => c.channel === "email" && c.purpose === "marketing")?.granted ?? false;

  return (
    <>
      <AccountNav />
      <h1 className="mb-6 text-2xl font-semibold">Hồ sơ</h1>
      <div className="grid gap-10">
        <ActionForm action={updateProfileAction} submit="Lưu hồ sơ">
          <Input name="full_name" label="Họ tên" defaultValue={me.full_name} required maxLength={120} />
          <Input name="email" label="Email" type="email" defaultValue={me.email} />
          <p className="-mt-2 text-xs text-neutral-500">Số điện thoại: {me.phone ?? "—"}</p>
          <Input name="birth_date" label="Ngày sinh" type="date" defaultValue={me.birth_date} />
          <label className="grid gap-1 text-sm">
            Giới tính
            <select name="gender" defaultValue={me.gender ?? ""} className="rounded border px-3 py-2">
              <option value="">Không nói</option>
              <option value="female">Nữ</option>
              <option value="male">Nam</option>
              <option value="other">Khác</option>
            </select>
            <FieldError name="gender" />
          </label>
        </ActionForm>

        {me.email && !me.email_verified ? (
          <ActionForm action={resendVerificationAction} submit="Gửi lại link xác minh" className="grid gap-2">
            <p className="text-sm text-amber-700">Email {me.email} chưa được xác minh.</p>
          </ActionForm>
        ) : null}

        <section className="grid gap-3">
          <h2 className="text-lg font-semibold">{me.has_password ? "Đổi mật khẩu" : "Đặt mật khẩu"}</h2>
          <ActionForm action={changePasswordAction} submit="Lưu mật khẩu">
            {me.has_password ? (
              <Input name="current_password" label="Mật khẩu hiện tại" type="password" autoComplete="current-password" required />
            ) : null}
            <Input name="password" label="Mật khẩu mới" type="password" autoComplete="new-password" required hint="Ít nhất 8 ký tự." />
            <Input name="password_confirmation" label="Nhập lại mật khẩu" type="password" autoComplete="new-password" required />
          </ActionForm>
        </section>

        <section className="grid gap-3">
          <h2 className="text-lg font-semibold">Nhận tin</h2>
          <ActionForm action={marketingAction} submit="Lưu">
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" name="granted" value="1" defaultChecked={marketing} className="mt-0.5" />
              Nhận email ưu đãi
            </label>
          </ActionForm>
        </section>

        <section className="grid gap-2 text-sm">
          <h2 className="text-lg font-semibold">Dữ liệu của bạn</h2>
          <a href="/api/account/export" className="underline">
            Tải dữ liệu cá nhân (JSON)
          </a>
          <Link href="/tai-khoan/xoa" className="text-red-700 underline">
            Xoá tài khoản
          </Link>
        </section>
      </div>
    </>
  );
}

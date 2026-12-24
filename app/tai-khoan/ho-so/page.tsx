import { getT, localHref } from "lib/i18n/server";
import { changePasswordAction, marketingAction, resendVerificationAction, updateProfileAction } from "app/actions/account";
import { ActionForm, FieldError, Input } from "components/account/form";
import { AccountNav } from "components/account/nav";
import { getConsents, requireMe } from "lib/vanishop/account";
import type { Metadata } from "next";
import Link from "components/link";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Hồ sơ") };
}

export default async function ProfilePage() {
  const t = await getT();
  const me = await requireMe("/tai-khoan/ho-so");
  const consents = await getConsents();
  const marketing = consents.find((c) => c.channel === "email" && c.purpose === "marketing")?.granted ?? false;

  return (
    <>
      <AccountNav />
      <h1 className="mb-6 text-2xl font-semibold">{t("Hồ sơ")}</h1>
      <div className="grid gap-10">
        <ActionForm action={updateProfileAction} submit={t("Lưu hồ sơ")}>
          <Input name="full_name" label={t("Họ tên")} defaultValue={me.full_name} required maxLength={120} />
          <Input name="email" label={t("Email")} type="email" defaultValue={me.email} />
          <p className="-mt-2 text-xs text-neutral-500">
            {t("Số điện thoại:")} {me.phone ?? "—"}
          </p>
          <Input name="birth_date" label={t("Ngày sinh")} type="date" defaultValue={me.birth_date} />
          <label className="grid gap-1 text-sm">
            {t("Giới tính")}
            <select name="gender" defaultValue={me.gender ?? ""} className="rounded border px-3 py-2">
              <option value="">{t("Không nói")}</option>
              <option value="female">{t("Nữ")}</option>
              <option value="male">{t("Nam")}</option>
              <option value="other">{t("Khác")}</option>
            </select>
            <FieldError name="gender" />
          </label>
        </ActionForm>

        {me.email && !me.email_verified ? (
          <ActionForm action={resendVerificationAction} submit={t("Gửi lại link xác minh")} className="grid gap-2">
            <p className="text-sm text-amber-700">
              {t("Email")} {me.email} {t("chưa được xác minh.")}
            </p>
          </ActionForm>
        ) : null}

        <section className="grid gap-3">
          <h2 className="text-lg font-semibold">{me.has_password ? t("Đổi mật khẩu") : t("Đặt mật khẩu")}</h2>
          <ActionForm action={changePasswordAction} submit={t("Lưu mật khẩu")}>
            {me.has_password ? (
              <Input name="current_password" label={t("Mật khẩu hiện tại")} type="password" autoComplete="current-password" required />
            ) : null}
            <Input
              name="password"
              label={t("Mật khẩu mới")}
              type="password"
              autoComplete="new-password"
              required
              hint={t("Ít nhất 8 ký tự.")}
            />
            <Input name="password_confirmation" label={t("Nhập lại mật khẩu")} type="password" autoComplete="new-password" required />
          </ActionForm>
        </section>

        <section className="grid gap-3">
          <h2 className="text-lg font-semibold">{t("Nhận tin")}</h2>
          <ActionForm action={marketingAction} submit={t("Lưu")}>
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" name="granted" value="1" defaultChecked={marketing} className="mt-0.5" />
              {t("Nhận email ưu đãi")}
            </label>
          </ActionForm>
        </section>

        <section className="grid gap-2 text-sm">
          <h2 className="text-lg font-semibold">{t("Dữ liệu của bạn")}</h2>
          <a href={await localHref("/api/account/export")} className="underline">
            {t("Tải dữ liệu cá nhân (JSON)")}
          </a>
          <Link href="/tai-khoan/xoa" className="text-red-700 underline">
            {t("Xoá tài khoản")}
          </Link>
        </section>
      </div>
    </>
  );
}

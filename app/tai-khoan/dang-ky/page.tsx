import { getT, localHref } from "lib/i18n/server";
import { registerAction } from "app/actions/auth";
import { ActionForm, Input } from "components/account/form";
import { safeBack } from "lib/action-result";
import { getMe } from "lib/vanishop/account";
import type { Metadata } from "next";
import Link from "components/link";
import { redirect } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Tạo tài khoản") };
}

type Props = { searchParams: Promise<{ "quay-lai"?: string }> };

/** Đăng ký: cửa hàng tự chấp nhận → đăng nhập luôn; cần xác minh → link email hoặc mã OTP (theo cài đặt VaniShop). */
export default async function RegisterPage({ searchParams }: Props) {
  const t = await getT();
  const back = safeBack((await searchParams)["quay-lai"]);
  if (await getMe()) redirect(await localHref(back));
  return (
    <div className="mx-auto grid max-w-sm gap-6">
      <h1 className="text-2xl font-semibold">{t("Tạo tài khoản")}</h1>
      <ActionForm action={registerAction} submit={t("Tạo tài khoản")}>
        <input type="hidden" name="quay-lai" value={back} />
        <Input name="full_name" label={t("Họ tên")} autoComplete="name" required maxLength={120} />
        <Input name="email" label={t("Email")} type="email" autoComplete="email" required />
        <Input name="phone" label={t("Số điện thoại")} type="tel" autoComplete="tel" required />
        <Input name="password" label={t("Mật khẩu")} type="password" autoComplete="new-password" required hint={t("Ít nhất 8 ký tự.")} />
        <Input name="password_confirmation" label={t("Nhập lại mật khẩu")} type="password" autoComplete="new-password" required />
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="marketing_email" value="1" className="mt-0.5" />
          {t("Nhận email ưu đãi")}
        </label>
      </ActionForm>
      <p className="text-sm">
        {t("Đã có tài khoản?")}{" "}
        <Link href={`/tai-khoan/dang-nhap?quay-lai=${encodeURIComponent(back)}`} className="underline">
          {t("Đăng nhập")}
        </Link>
      </p>
    </div>
  );
}

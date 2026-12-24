import { getT } from "lib/i18n/server";
import Link from "components/link";

export default async function NotFound() {
  const t = await getT();
  return (
    <div className="mx-auto my-16 max-w-xl px-4 text-center">
      <h1 className="text-2xl font-semibold">{t("Không tìm thấy trang")}</h1>
      <p className="my-4 text-neutral-600">{t("Trang bạn tìm không tồn tại hoặc đã bị gỡ.")}</p>
      <Link href="/" className="underline underline-offset-4">
        {t("Về trang chủ")}
      </Link>
    </div>
  );
}

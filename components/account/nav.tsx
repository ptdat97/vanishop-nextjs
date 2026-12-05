import { logoutAction } from "app/actions/auth";
import Link from "next/link";

const LINKS = [
  ["/tai-khoan", "Tổng quan"],
  ["/tai-khoan/don-hang", "Đơn hàng"],
  ["/tai-khoan/ho-so", "Hồ sơ"],
  ["/tai-khoan/dia-chi", "Địa chỉ"],
] as const;

/** Menu tài khoản (cùng URL với Blade). Trang tài khoản do plugin thêm chưa có API: GAP-G3. */
export function AccountNav() {
  return (
    <nav className="mb-6 flex flex-wrap items-center gap-4 border-b pb-3 text-sm">
      {LINKS.map(([href, label]) => (
        <Link key={href} href={href} className="hover:underline">
          {label}
        </Link>
      ))}
      <form action={logoutAction} className="ml-auto">
        <button type="submit" className="text-neutral-500 hover:underline">
          Đăng xuất
        </button>
      </form>
    </nav>
  );
}

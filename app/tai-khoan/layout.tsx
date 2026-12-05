import type { Metadata } from "next";

/** Trang tài khoản theo cookie phiên: không bao giờ dựng sẵn, không cho máy tìm kiếm. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false } };

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-screen-md px-4 py-8">{children}</div>;
}

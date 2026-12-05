"use client";

import { UserIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { useEffect, useState } from "react";

/** Header: "Tài khoản" khi đã đăng nhập, "Đăng nhập" khi chưa — đọc qua BFF để trang catalog vẫn cache được. */
export function AccountButton() {
  const [state, setState] = useState<{ signed_in: boolean; name: string | null } | null>(null);
  useEffect(() => {
    fetch("/api/account/state", { cache: "no-store" })
      .then((r) => r.json() as Promise<{ data: { signed_in: boolean; name: string | null } }>)
      .then((body) => setState(body.data))
      .catch(() => undefined);
  }, []);
  const label = state?.signed_in ? `Tài khoản${state.name ? ` (${state.name})` : ""}` : "Đăng nhập";
  return (
    <Link
      href={state?.signed_in ? "/tai-khoan" : "/tai-khoan/dang-nhap"}
      aria-label={label}
      title={label}
      className="flex h-11 w-11 items-center justify-center rounded-md border border-neutral-200"
    >
      <UserIcon className="h-4" />
    </Link>
  );
}

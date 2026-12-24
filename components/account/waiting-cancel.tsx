"use client";

import { useT } from "lib/i18n/client";
import { cancelWaitingAction } from "app/actions/back-in-stock";
import { useState, useTransition } from "react";

/** Nút huỷ một đăng ký chờ hàng; huỷ xong trang tự làm mới. */
export function WaitingCancel({ id }: { id: number }) {
  const t = useT();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <span className="grid justify-items-end">
      <button
        type="button"
        disabled={pending}
        className="text-neutral-500 underline"
        onClick={() =>
          start(async () => {
            const result = await cancelWaitingAction(id);
            setError(result.ok ? null : result.message);
          })
        }
      >
        {t("Huỷ")}
      </button>
      {error ? <span className="text-red-600">{error}</span> : null}
    </span>
  );
}

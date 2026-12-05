"use client";

import { defaultAddressAction, deleteAddressAction } from "app/actions/account";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function AddressActions({ id, isDefault }: { id: number; isDefault: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const act = (action: () => ReturnType<typeof deleteAddressAction>) =>
    start(async () => {
      const result = await action();
      setError(result.ok ? null : result.message);
      router.refresh();
    });

  return (
    <div className="flex gap-3 text-sm" aria-busy={pending}>
      {isDefault ? null : (
        <button type="button" className="underline" onClick={() => act(() => defaultAddressAction(id))}>
          Đặt mặc định
        </button>
      )}
      <button
        type="button"
        className="text-red-700 underline"
        onClick={() => confirm("Xoá địa chỉ này?") && act(() => deleteAddressAction(id))}
      >
        Xoá
      </button>
      {error ? <span className="text-red-600">{error}</span> : null}
    </div>
  );
}

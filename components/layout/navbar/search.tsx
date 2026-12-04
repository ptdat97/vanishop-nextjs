"use client";

import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import Form from "next/form";
import { useSearchParams } from "next/navigation";

/** Ô tìm kiếm gửi tới /tim-kiem (cùng scheme URL với Blade — PLAN D2). Gợi ý khi gõ: N1. */
export default function Search({ placeholder }: { placeholder: string }) {
  const searchParams = useSearchParams();

  return (
    <Form action="/tim-kiem" className="relative w-full max-w-[550px] lg:w-80 xl:w-full">
      <input
        key={searchParams?.get("q")}
        type="text"
        name="q"
        placeholder={placeholder}
        autoComplete="off"
        defaultValue={searchParams?.get("q") || ""}
        className="text-md w-full rounded-lg border bg-white px-4 py-2 text-black placeholder:text-neutral-500 md:text-sm"
      />
      <div className="absolute top-0 right-0 mr-3 flex h-full items-center">
        <MagnifyingGlassIcon className="h-4" />
      </div>
    </Form>
  );
}

export function SearchSkeleton({ placeholder }: { placeholder: string }) {
  return (
    <form className="relative w-full max-w-[550px] lg:w-80 xl:w-full">
      <input
        placeholder={placeholder}
        className="w-full rounded-lg border bg-white px-4 py-2 text-sm text-black placeholder:text-neutral-500"
      />
      <div className="absolute top-0 right-0 mr-3 flex h-full items-center">
        <MagnifyingGlassIcon className="h-4" />
      </div>
    </form>
  );
}

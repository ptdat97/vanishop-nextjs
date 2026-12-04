"use client";

import { messagesFor } from "lib/messages";

export default function Error({ reset }: { reset: () => void }) {
  const t = messagesFor(typeof document === "undefined" ? undefined : document.documentElement.lang);
  return (
    <div className="mx-auto my-4 flex max-w-xl flex-col rounded-lg border border-neutral-200 bg-white p-8 md:p-12">
      <h2 className="text-xl font-bold">{t.error_title}</h2>
      <p className="my-2">{t.error_body}</p>
      <button
        className="mx-auto mt-4 flex w-full items-center justify-center rounded-full bg-black p-4 tracking-wide text-white hover:opacity-90"
        onClick={() => reset()}
      >
        {t.retry}
      </button>
    </div>
  );
}

import { messagesFor } from "lib/messages";
import Link from "next/link";

export default function NotFound() {
  const t = messagesFor("vi");
  return (
    <div className="mx-auto my-16 max-w-xl px-4 text-center">
      <h1 className="text-2xl font-semibold">{t.not_found_title}</h1>
      <p className="my-4 text-neutral-600">{t.not_found_body}</p>
      <Link href="/" className="underline underline-offset-4">
        {t.back_home}
      </Link>
    </div>
  );
}

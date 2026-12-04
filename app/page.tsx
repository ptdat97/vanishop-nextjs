import { cached, storefrontApi, unwrap } from "lib/vanishop/client";

/**
 * Trang chủ dựng từ khối (`GET /pages/home`). N0 chỉ liệt kê loại khối; dựng từng khối là việc của N1.
 */
export default async function HomePage() {
  const home = unwrap(await storefrontApi().GET("/pages/home", { fetch: cached(["home"]) }));
  const blocks = home.data ?? [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="sr-only">Trang chủ</h1>
      <ol className="grid gap-3 text-sm text-neutral-600">
        {blocks.map((block, index) => (
          <li key={index} className="rounded-lg border border-dashed border-neutral-300 bg-white p-4">
            <code>{block.type}</code> — chưa dựng (N1)
          </li>
        ))}
      </ol>
    </section>
  );
}

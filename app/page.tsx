import { HomeBlocks } from "components/home/blocks";
import { cached, storefrontApi, unwrap } from "lib/vanishop/client";

/** Trang chủ dựng từ khối (`GET /pages/home`). Chưa cấu hình → trang trống (`meta.configured: false`). */
export default async function HomePage() {
  const home = unwrap(await storefrontApi().GET("/pages/home", { fetch: cached(["home"]) }));
  return <HomeBlocks blocks={home.data ?? []} />;
}

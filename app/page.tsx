import { HomeBlocks } from "components/home/blocks";
import { PaymentReturnNotice } from "components/home/payment-return-notice";
import { cached, storefrontApi, unwrap } from "lib/vanishop/client";
import { Suspense } from "react";

/** Trang chủ dựng từ khối (`GET /pages/home`). Chưa cấu hình → trang trống (`meta.configured: false`). */
export default async function HomePage() {
  const home = unwrap(await storefrontApi().GET("/pages/home", { fetch: cached(["home"]) }));
  return (
    <>
      <Suspense>
        <PaymentReturnNotice />
      </Suspense>
      <HomeBlocks blocks={home.data ?? []} />
    </>
  );
}

import { getT } from "lib/i18n/server";
import { getTracking } from "lib/vanishop/tracking";
import Script from "next/script";

/**
 * Mã đo lường (G41): in cấu hình cho `tracking.js` (cùng script với Blade) và thanh đồng ý cookie mà script tự gắn nút
 * (`[data-vani-consent]`, hiện khi khách chưa chọn). Chưa cấu hình mã hoặc plugin tắt → không in gì.
 */
export async function TrackingScripts() {
  const t = await getT();
  const tracking = await getTracking();
  if (!tracking?.config || !tracking.script_url) return null;
  // `<` thoát thành < để chuỗi cấu hình không đóng được thẻ script.
  const config = JSON.stringify(tracking.config).replace(/</g, "\\u003c");
  return (
    <>
      <script type="application/json" id="vani-tracking-config" dangerouslySetInnerHTML={{ __html: config }} />
      <Script src={tracking.script_url} strategy="afterInteractive" />
      {tracking.config.consent === "banner" ? (
        <div
          data-vani-consent=""
          hidden
          role="region"
          aria-label={t("Đồng ý cookie")}
          className="fixed inset-x-0 bottom-0 z-50 border-t bg-white p-4 text-sm shadow-lg"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3">
            <p className="flex-1">{tracking.consent_text}</p>
            <button type="button" data-vani-consent-deny="" className="rounded border px-3 py-1.5">
              {t("Từ chối")}
            </button>
            <button type="button" data-vani-consent-accept="" className="rounded bg-black px-3 py-1.5 text-white">
              {t("Đồng ý")}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

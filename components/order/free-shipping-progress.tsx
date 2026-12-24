import type { Extensions } from "lib/vanishop/extensions";

type Progress = Extensions["cart"]["vani.promotion-rules"]["free_shipping_progress"];

/** Thanh tiến độ miễn phí giao (`vani.promotion-rules`, G52): câu chữ, màu và nơi hiện do Admin đặt; không có dữ liệu = không hiện. */
export function FreeShippingProgress({ progress }: { progress: Progress | undefined }) {
  if (!progress) return null;
  return (
    <div className="grid gap-2.5 rounded bg-neutral-100 p-3.5 text-sm" data-free-shipping-progress>
      <p className={progress.achieved ? "font-medium text-emerald-700" : undefined}>{progress.message}</p>
      <div
        className="h-1.5 overflow-hidden rounded bg-neutral-300"
        role="progressbar"
        aria-label={progress.message}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.percent}
      >
        <div className="h-full rounded bg-black" style={{ width: `${progress.percent}%`, backgroundColor: progress.color ?? undefined }} />
      </div>
    </div>
  );
}

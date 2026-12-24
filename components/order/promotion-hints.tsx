type Hint = { name: string; target: "merchandise" | "shipping"; message: string };

/**
 * Khuyến mãi tự động suýt đạt (`promotion_hints`): VaniShop tính khoản còn thiếu và viết sẵn câu cho khách. Gợi ý phí giao
 * do `FreeShippingProgress` hiện, theo công tắc của Admin.
 */
export function PromotionHints({ hints }: { hints: Hint[] | undefined }) {
  const merchandise = (hints ?? []).filter((hint) => hint.target === "merchandise");
  if (merchandise.length === 0) return null;
  return (
    <ul className="grid gap-1 rounded bg-emerald-50 px-3 py-2 text-sm text-emerald-800" data-promotion-hints>
      {merchandise.map((hint) => (
        <li key={hint.name}>{hint.message}</li>
      ))}
    </ul>
  );
}

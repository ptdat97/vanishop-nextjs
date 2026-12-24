type Hint = { name: string; message: string };

/** Khuyến mãi tự động suýt đạt (`promotion_hints`): VaniShop tính khoản còn thiếu và viết sẵn câu cho khách. */
export function PromotionHints({ hints }: { hints: Hint[] | undefined }) {
  if (!hints?.length) return null;
  return (
    <ul className="grid gap-1 rounded bg-emerald-50 px-3 py-2 text-sm text-emerald-800" data-promotion-hints>
      {hints.map((hint) => (
        <li key={hint.name}>{hint.message}</li>
      ))}
    </ul>
  );
}

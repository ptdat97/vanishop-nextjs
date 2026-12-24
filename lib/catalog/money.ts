/** Quy tắc định dạng tiền của cửa hàng (`GET /store` → `currency`). */
export type CurrencyFormat = {
  exponent: number;
  thousands_separator: string;
  decimal_separator: string;
  symbol: string;
  /** Ký hiệu đứng trước số ("$51.60"); cửa hàng tiếng Việt đặt sau. */
  symbol_first: boolean;
};

/**
 * Định dạng số tiền ở đơn vị nhỏ nhất theo quy tắc của cửa hàng, cùng dạng với `formatted` mà VaniShop trả
 * (vd. `500.000 ₫`). Chỉ dùng cho số tiền API công bố dạng số trần (cài đặt plugin), còn tiền khác dùng `formatted`.
 */
export function formatAmount(amount: number, currency: CurrencyFormat): string {
  const negative = amount < 0;
  const digits = Math.abs(Math.trunc(amount))
    .toString()
    .padStart(currency.exponent + 1, "0");
  const whole = currency.exponent > 0 ? digits.slice(0, -currency.exponent) : digits;
  const fraction = currency.exponent > 0 ? digits.slice(-currency.exponent) : "";
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, currency.thousands_separator);
  const number = `${negative ? "-" : ""}${grouped}${fraction ? currency.decimal_separator + fraction : ""}`;
  return currency.symbol_first ? `${currency.symbol}${number}` : `${number} ${currency.symbol}`;
}

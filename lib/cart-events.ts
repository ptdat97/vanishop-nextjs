/** Báo các thành phần client (số lượng trên header) rằng giỏ vừa đổi. */
export const CART_CHANGED = "vs:cart-changed";

export function notifyCartChanged(itemCount?: number): void {
  window.dispatchEvent(new CustomEvent(CART_CHANGED, { detail: { itemCount } }));
}

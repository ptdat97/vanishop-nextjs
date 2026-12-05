import { getCart } from "lib/vanishop/cart";

/** GAP-G30: đăng nhập OTP không gộp giỏ vãng lai — báo trước khi giỏ đang có hàng. */
export async function OtpCartNotice() {
  const cart = await getCart();
  if (!cart?.item_count) return null;
  return (
    <p role="note" className="rounded bg-amber-50 px-3 py-2 text-sm text-amber-800" data-gap="G30">
      Giỏ hàng hiện tại ({cart.item_count} sản phẩm) chưa được chuyển vào tài khoản khi đăng nhập bằng mã SĐT. Đăng nhập bằng email để giữ
      giỏ, hoặc đăng xuất để thấy lại giỏ này.
    </p>
  );
}

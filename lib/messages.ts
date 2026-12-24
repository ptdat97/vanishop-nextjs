/** Chữ giao diện của storefront (không phải dữ liệu cửa hàng). Đủ `vi` + `en` như quy ước của VaniShop. */
const messages = {
  vi: {
    search_placeholder: "Tìm sản phẩm…",
    open_menu: "Mở menu",
    close_menu: "Đóng menu",
    cart: "Giỏ hàng",
    account: "Tài khoản",
    contact: "Liên hệ",
    ship_to: "Giao đến",
    payment_methods: "Thanh toán",
    error_title: "Có lỗi xảy ra",
    error_body: "Cửa hàng đang gặp sự cố tạm thời. Vui lòng thử lại.",
    retry: "Thử lại",
    not_found_title: "Không tìm thấy trang",
    not_found_body: "Trang bạn tìm không tồn tại hoặc đã bị gỡ.",
    back_home: "Về trang chủ",
    announcements: "Thông báo",
    previous_announcement: "Thông báo trước",
    next_announcement: "Thông báo sau",
  },
  en: {
    search_placeholder: "Search products…",
    open_menu: "Open menu",
    close_menu: "Close menu",
    cart: "Cart",
    account: "Account",
    contact: "Contact",
    ship_to: "Ship to",
    payment_methods: "Payment",
    error_title: "Something went wrong",
    error_body: "The store is having a temporary problem. Please try again.",
    retry: "Try again",
    not_found_title: "Page not found",
    not_found_body: "The page you are looking for does not exist or was removed.",
    back_home: "Back to home",
    announcements: "Announcements",
    previous_announcement: "Previous announcement",
    next_announcement: "Next announcement",
  },
} as const;

export type Locale = keyof typeof messages;
export type Messages = { [K in keyof (typeof messages)["vi"]]: string };

export function messagesFor(locale: string | undefined): Messages {
  return messages[(locale as Locale) in messages ? (locale as Locale) : "vi"];
}

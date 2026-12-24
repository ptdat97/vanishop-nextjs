// Sinh bởi `npm run api:types` từ ./api — không sửa tay.
export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        "extension.cart": components["schemas"]["progress"];
        "extension.quote": components["schemas"]["progress"];
        /** @description Thanh tiến độ miễn phí giao. Không có khoá plugin khi không có gì để hiện: Admin tắt thanh ở trang này, giỏ trống, hoặc không có khuyến mãi phí giao tự động. Ở giỏ chỉ có trong lệnh xem (`GET /carts/{id}`, `GET /me/cart`). */
        progress: {
            free_shipping_progress: {
                /** @description Tiền còn thiếu, 0 khi đã đạt. */
                remaining: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                /** @description 0–99 khi chưa đạt, 100 khi đã đạt. */
                percent: number;
                achieved: boolean;
                /** @description Câu để in, theo ngôn ngữ của request; Admin đổi được. */
                message: string;
                /** @description Màu thanh `#rrggbb`; null = màu nhấn của giao diện. */
                color: string | null;
            };
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;

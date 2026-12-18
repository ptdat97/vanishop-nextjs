// Sinh bởi `npm run api:types` từ ./api — không sửa tay.
export interface paths {
    "/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Hạng, điểm khả dụng/chờ, điểm sắp hết hạn, quy tắc tích/đổi */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["me"];
                    };
                };
                /** @description Chưa đăng nhập */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["error.v1"];
                    };
                };
                /** @description Quá hạn mức request (rate limit) */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["error.v1"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/ledger": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Lịch sử điểm (mới nhất trước, 20 dòng/trang) */
        get: {
            parameters: {
                query?: {
                    page?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ledger"];
                    };
                };
                /** @description Chưa đăng nhập */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["error.v1"];
                    };
                };
                /** @description Tham số không hợp lệ */
                422: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["error.v1"];
                    };
                };
                /** @description Quá hạn mức request (rate limit) */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["error.v1"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        "extension.product": components["schemas"]["product"];
        /** Số tiền */
        money: {
            amount: number;
            currency: string;
            formatted: string;
        };
        /** Điểm thưởng của khách */
        me: {
            data: {
                tier: {
                    code: string;
                    name: string;
                    earn_multiplier: number;
                } | null;
                next_tier: {
                    code: string;
                    name: string;
                    threshold: components["schemas"]["money"];
                    remaining: components["schemas"]["money"];
                } | null;
                spend_12m: components["schemas"]["money"];
                available: number;
                available_value: components["schemas"]["money"];
                pending: number;
                expiring: {
                    points: number;
                    /** Format: date-time */
                    expires_at: string;
                }[];
                rules: {
                    earn_unit: components["schemas"]["money"];
                    point_value: components["schemas"]["money"];
                    min_redeem: number;
                    max_redeem_percent: number;
                    expiry_months: number;
                };
            };
        };
        /**
         * Lỗi API (v1)
         * @description Mọi lỗi của /api/* có cùng hình dạng. `code` ổn định để máy xử lý (vd. integration.unauthenticated, validation.failed, http.429); `message` cho người đọc, có thể đổi.
         */
        "error.v1": {
            error: {
                code: string;
                message: string;
                /** @description Dữ liệu kèm theo: validation.failed → danh sách {field, messages}; lỗi nghiệp vụ → khoá/giá trị liên quan. */
                details?: Record<string, unknown> | unknown[];
                /** @description Gửi kèm khi báo lỗi cho VaniShop để tra log. */
                correlation_id?: string | null;
            };
        };
        /** Lịch sử điểm */
        ledger: {
            data: {
                id: number;
                /** @enum {string} */
                type: "earn" | "release" | "revert" | "redeem" | "refund" | "expire" | "adjust" | "bonus";
                label: string;
                points: number;
                /** @enum {string} */
                bucket: "pending" | "available";
                /** Format: date-time */
                created_at: string;
            }[];
            meta: {
                page: number;
                per_page: number;
                total: number;
            };
        };
        /** @description Không có khoá plugin khi sản phẩm không tích được điểm. */
        product: {
            /** @description Điểm dự kiến tích được khi mua, tính theo giá thấp nhất và hạng thấp nhất (giống nhau với mọi khách). */
            estimated_points: number;
            /** @description Mã hạng dùng để tính; null khi cửa hàng chưa có hạng. */
            tier: string | null;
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

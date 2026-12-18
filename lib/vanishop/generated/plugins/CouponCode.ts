// Sinh bởi `npm run api:types` từ ./api — không sửa tay.
export interface paths {
    "/products/{product}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Mã công khai đang chạy áp cho sản phẩm */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    product: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Mã, ưu đãi, điều kiện, hạn dùng. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["offers"];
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
    "/carts/{cart}/wallet": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Ví voucher của giỏ */
        get: {
            parameters: {
                query?: never;
                header?: {
                    "X-Vani-Cart-Token"?: string;
                };
                path: {
                    cart: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Mã công khai + mã riêng của khách đăng nhập, mỗi mã tính thử trên giỏ; meta.best = mã dùng được giảm nhiều nhất. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["wallet"];
                    };
                };
                /** @description Bearer sai hoặc hết hạn. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["error.v1"];
                    };
                };
                /** @description Giỏ không tồn tại, sai token giỏ, hoặc không phải giỏ của khách đăng nhập. */
                404: {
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
    "/mine": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Mã riêng của khách đăng nhập */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Nhóm theo dùng được / đã dùng / hết hạn. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["mine"];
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
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        offers: {
            data: {
                code: string;
                title: string;
                description: string;
                conditions: string[];
                /**
                 * Format: date-time
                 * @description Thời điểm hết hạn, ISO-8601 theo giờ cửa hàng; null khi không giới hạn.
                 */
                expires_at: string | null;
                /** @description Thời điểm hết hạn viết sẵn theo định dạng của cửa hàng; null khi không giới hạn. */
                expires_label: string | null;
                remaining: number | null;
                personal: boolean;
                /** @description Sanitized HTML when the description contains formatting. */
                description_html?: string;
            }[];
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
        wallet: {
            data: {
                code: string;
                title: string;
                description: string;
                conditions: string[];
                /**
                 * Format: date-time
                 * @description Thời điểm hết hạn, ISO-8601 theo giờ cửa hàng; null khi không giới hạn.
                 */
                expires_at: string | null;
                /** @description Thời điểm hết hạn viết sẵn theo định dạng của cửa hàng; null khi không giới hạn. */
                expires_label: string | null;
                remaining: number | null;
                personal: boolean;
                applicable: boolean;
                applied: boolean;
                /** @description Mã đang gắn cùng loại (giảm giá sản phẩm / giảm phí giao) mà mã này sẽ thay khi khách bấm "Đổi sang mã này" (Core 0.5.194); null = thêm được. */
                replaces?: string | null;
                discount: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                message: string | null;
                /** @description Sanitized HTML when the description contains formatting. */
                description_html?: string;
            }[];
            meta: {
                best: string | null;
            };
        };
        mine: {
            data: {
                usable: {
                    code: string;
                    title: string;
                    description: string;
                    conditions: string[];
                    /**
                     * Format: date-time
                     * @description Thời điểm hết hạn, ISO-8601 theo giờ cửa hàng; null khi không giới hạn.
                     */
                    expires_at: string | null;
                    /** @description Thời điểm hết hạn viết sẵn theo định dạng của cửa hàng; null khi không giới hạn. */
                    expires_label: string | null;
                    remaining: number | null;
                    personal: boolean;
                    /** @description Sanitized HTML when the description contains formatting. */
                    description_html?: string;
                }[];
                used: {
                    code: string;
                    title: string;
                    description: string;
                    conditions: string[];
                    /**
                     * Format: date-time
                     * @description Thời điểm hết hạn, ISO-8601 theo giờ cửa hàng; null khi không giới hạn.
                     */
                    expires_at: string | null;
                    /** @description Thời điểm hết hạn viết sẵn theo định dạng của cửa hàng; null khi không giới hạn. */
                    expires_label: string | null;
                    remaining: number | null;
                    personal: boolean;
                    /** @description Sanitized HTML when the description contains formatting. */
                    description_html?: string;
                }[];
                expired: {
                    code: string;
                    title: string;
                    description: string;
                    conditions: string[];
                    /**
                     * Format: date-time
                     * @description Thời điểm hết hạn, ISO-8601 theo giờ cửa hàng; null khi không giới hạn.
                     */
                    expires_at: string | null;
                    /** @description Thời điểm hết hạn viết sẵn theo định dạng của cửa hàng; null khi không giới hạn. */
                    expires_label: string | null;
                    remaining: number | null;
                    personal: boolean;
                    /** @description Sanitized HTML when the description contains formatting. */
                    description_html?: string;
                }[];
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

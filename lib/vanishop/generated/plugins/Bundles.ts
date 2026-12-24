// Sinh bởi `npm run api:types` từ ./api — không sửa tay.
export interface paths {
    "/bundles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Danh sách combo đang chạy */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    /** @description Id sản phẩm: chỉ combo đang chạy chứa sản phẩm này (tối đa 3, một trang), như khung "Mua trọn bộ" ở trang sản phẩm. */
                    product?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Trang combo cùng giá, SKU và số lượng của từng món. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["bundles"];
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
        "block.bundle": components["schemas"]["bundle-2"];
        /**
         * Thẻ sản phẩm
         * @description Một sản phẩm trong danh sách. Plugin có thể thêm `extensions.<plugin id>`.
         */
        "product-card.v1": {
            id: number;
            slug: string;
            locales?: string[];
            product_code: string;
            name: string | null;
            brand: {
                id: number;
                slug: string;
                name: string;
            } | null;
            image_url: string | null;
            image_srcset?: string | null;
            /** @description Ảnh tĩnh thứ hai của thẻ, ưu tiên ảnh chung theo thứ tự, sau đó đến ảnh SKU đang bán. Chỉ có khi tìm được ảnh khác ảnh bìa. */
            hover_image?: {
                url: string;
                srcset?: string | null;
            };
            colors: {
                code: string;
                name?: string | null;
                hex?: string | null;
                family: string;
                image_url?: string | null;
            }[];
            /** @description Khoảng giá của sản phẩm; null khi chưa có giá hoặc giá bị ẩn với người xem (`price_hidden`). */
            price: {
                min: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                max: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                compare_at: {
                    amount: number;
                    currency: string;
                    formatted: string;
                } | null;
                discount_percent: number | null;
                /** @description Mã bảng giá đã cho ra giá của các SKU (vd. bảng giá chiến dịch), để client/plugin gắn nhãn theo bảng giá. */
                price_list_codes?: string[];
            } | null;
            price_hidden: boolean;
            in_stock: boolean;
            /**
             * @description Trạng thái để ghi nhãn thẻ; null khi không có SKU đang bán. `not_in_market` = sản phẩm chưa bán ở thị trường đang xem (chưa SKU nào có giá ở tiền tệ đó): không ghi hết hàng. Mức `low_stock` chỉ có ở trang chi tiết.
             * @enum {string|null}
             */
            availability_status: "in_stock" | "out_of_stock" | "not_in_market" | null;
            /** @description Dữ liệu do plugin bổ sung qua StorefrontEnricher (resource `product_card`): `<plugin id>` → dữ liệu của plugin (schema: `components.schemas["extension.<resource>"]` trong `openapi.json` của plugin). Không có plugin nào bổ sung thì không có khoá này. */
            extensions?: {
                [key: string]: unknown;
            };
        };
        /** Combo */
        bundle: {
            id: number;
            slug: string;
            name: string;
            description: string;
            image_url: string | null;
            discount_percent: number;
            items: {
                product: components["schemas"]["product-card.v1"];
                quantity: number;
                variants: {
                    id: number;
                    label: string;
                    available: boolean;
                }[];
                available: boolean;
                selected_variant_id: number | null;
            }[];
            available: boolean;
            total: {
                amount: number;
                currency: string;
                formatted: string;
            } | null;
            compare_at: {
                amount: number;
                currency: string;
                formatted: string;
            } | null;
            saving: {
                amount: number;
                currency: string;
                formatted: string;
            } | null;
            /** @description Sanitized HTML when the description contains formatting. */
            description_html?: string;
        };
        bundles: {
            data: components["schemas"]["bundle"][];
            meta: {
                page: number;
                per_page: number;
                has_next_page: boolean;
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
        /**
         * Khối trang chủ bundle
         * @description Một combo (`GET /pages/home`, G15). `bundle` null khi combo không còn.
         */
        "bundle-2": {
            title: string;
            bundle: components["schemas"]["bundle"] | null;
            /** @description Script chọn biến thể của theme Blade; client headless không cần. */
            scriptSrc: string;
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

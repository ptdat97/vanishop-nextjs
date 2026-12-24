// Sinh bởi `npm run api:types` từ ./api — không sửa tay.
export interface paths {
    "/campaigns": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Chiến dịch đang chạy và sắp chạy, kèm thẻ sản phẩm */
        get: {
            parameters: {
                query?: {
                    /** @description Lọc theo trạng thái; giá trị khác → tất cả. */
                    status?: "running" | "upcoming";
                    /** @description Mặc định `default`. */
                    sort?: "default" | "ending_soon" | "low_stock";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Nhãn, badge, đếm ngược, suất, sản phẩm. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["campaigns"];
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
    "/products/{product}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Chiến dịch của một sản phẩm (số suất còn lại đọc trực tiếp, không cache) */
        get: {
            parameters: {
                query?: {
                    /** @description Đọc suất của đúng chiến dịch đang hiển thị trên trang sản phẩm. */
                    campaign_id?: number;
                };
                header?: never;
                path: {
                    product: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Chiến dịch đang chạy (hoặc sắp chạy) có sản phẩm; null nếu không có. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["offer"];
                    };
                };
                /** @description campaign_id không hợp lệ (lỗi error.v1 của Core). */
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
        "block.pricing_campaign": components["schemas"]["pricing_campaign"];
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
        "image-source.v1": {
            url: string;
            srcset: string;
            width: number | null;
            height: number | null;
        };
        "responsive-image.v1": {
            desktop: components["schemas"]["image-source.v1"];
            mobile?: components["schemas"]["image-source.v1"];
        } | null;
        /** Chiến dịch giá */
        campaign: {
            id: number;
            label: string;
            badge: string;
            badge_style: string;
            accent_color: string | null;
            /** @description Markdown đã lưu từ trước hoặc văn bản thuần của nội dung soạn bằng editor. */
            content: string;
            /** @description HTML đã làm sạch dùng chung với trang Ưu đãi Blade. Null khi nội dung rỗng. */
            content_html: string | null;
            banner_url: string | null;
            running: boolean;
            starts_at: string | null;
            ends_at: string;
            show_countdown: boolean;
            show_stock: boolean;
            limit: number | null;
            sold: number;
            remaining: number | null;
            products: components["schemas"]["product-card.v1"][];
            responsive_image?: components["schemas"]["responsive-image.v1"];
        };
        campaigns: {
            data: components["schemas"]["campaign"][];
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
        offer: {
            data: {
                campaign_id: number;
                label: string;
                badge: string;
                badge_style: string;
                accent_color: string | null;
                running: boolean;
                starts_at: string | null;
                ends_at: string;
                ends_at_ts: number;
                starts_at_ts: number | null;
                show_countdown: boolean;
                show_stock: boolean;
                limit: number | null;
                sold: number;
                remaining: number | null;
                sold_percent: number | null;
                per_customer: number | null;
                badge_class: string;
                expected_price: string | null;
            } | null;
        };
        /**
         * Khối trang chủ pricing_campaign
         * @description Một chiến dịch giá (`GET /pages/home`, G15). `campaign` null khi chiến dịch đã chọn không còn chạy/sắp chạy.
         */
        pricing_campaign: {
            title: string;
            campaign: components["schemas"]["campaign"] | null;
            /** @description Script đếm ngược của theme Blade; client headless không cần. */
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

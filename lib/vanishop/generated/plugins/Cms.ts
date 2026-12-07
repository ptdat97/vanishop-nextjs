// Sinh bởi `npm run api:types` từ ./api — không sửa tay.
export interface paths {
    "/pages/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Trang nội dung đã xuất bản */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Trang (HTML đã làm sạch). */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["page"];
                    };
                };
                /** @description Không có hoặc chưa xuất bản */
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
    "/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Danh mục bài viết */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Danh mục. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["categories"];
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
    "/category-banners/{category}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Banner đầu trang danh mục sản phẩm */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description Id danh mục sản phẩm (Catalog). */
                    category: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Banner, hoặc data null khi danh mục không có banner đang bật. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["category-banner"];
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
    "/posts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Bài viết đã xuất bản (lọc ?category=) */
        get: {
            parameters: {
                query?: {
                    /** @description Slug danh mục bài viết; không tồn tại → 404. */
                    category?: string;
                    page?: number;
                    /** @description Mặc định theo cấu hình, tối đa 50. */
                    per_page?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Trang bài viết. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["posts"];
                    };
                };
                /** @description Tham số sai */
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
    "/posts/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Chi tiết bài viết */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Bài viết kèm sản phẩm liên quan. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["post"];
                    };
                };
                /** @description Không có hoặc chưa xuất bản */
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
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        "block.cms_latest_posts": components["schemas"]["cms_latest_posts"];
        /** GET /pages/{slug} */
        page: {
            data: {
                slug: string;
                title: string;
                html: string;
                meta_title: string | null;
                meta_description: string | null;
                url: string;
                /**
                 * Format: date-time
                 * @description ISO-8601 theo múi giờ cửa hàng.
                 */
                updated_at: string | null;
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
        /** GET /categories */
        categories: {
            data: {
                slug: string;
                name: string;
                description?: string | null;
                url: string;
                meta_title?: string | null;
                meta_description?: string | null;
                /** @description Sanitized HTML when the description contains formatting. */
                description_html?: string;
            }[];
        };
        /** GET /category-banners/{category} */
        "category-banner": {
            data: {
                title: string | null;
                /** @description Nội dung markdown đã chuyển sang HTML an toàn. */
                html: string | null;
                button_text: string | null;
                /** @description Đường dẫn trong cửa hàng hoặc https; null khi không có chữ nút. */
                button_url: string | null;
                /** @description URL ảnh desktop. */
                desktop: string | null;
                desktop_srcset: string | null;
                /** @description URL ảnh mobile; thiếu thì dùng ảnh desktop. */
                mobile: string | null;
            } | null;
        };
        /** Bài viết (tóm tắt) */
        "post-summary": {
            slug: string;
            title: string;
            excerpt?: string | null;
            cover_url?: string | null;
            cover_srcset?: string | null;
            cover_width?: number | null;
            cover_height?: number | null;
            url: string;
            /**
             * Format: date-time
             * @description ISO-8601 theo múi giờ cửa hàng.
             */
            published_at: string | null;
            /** @description Ngày hiển thị theo định dạng cửa hàng (tiện cho client đơn giản). */
            published_date?: string | null;
            category: {
                slug: string;
                name: string;
                description?: string | null;
                url: string;
                meta_title?: string | null;
                meta_description?: string | null;
                /** @description Sanitized HTML when the description contains formatting. */
                description_html?: string;
            } | null;
        };
        /** GET /posts */
        posts: {
            data: components["schemas"]["post-summary"][];
            meta: {
                page: number;
                per_page: number;
                total: number;
            };
        };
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
            /** @description Dữ liệu do plugin bổ sung qua StorefrontEnricher (resource `product_card`): `<plugin id>` → dữ liệu của plugin (mô tả trong OpenAPI/tài liệu của plugin). Không có plugin nào bổ sung thì không có khoá này. */
            extensions?: {
                [key: string]: unknown;
            };
        };
        /** GET /posts/{slug} */
        post: {
            data: {
                slug: string;
                title: string;
                excerpt?: string | null;
                cover_url?: string | null;
                cover_srcset?: string | null;
                cover_width?: number | null;
                cover_height?: number | null;
                url: string;
                /**
                 * Format: date-time
                 * @description ISO-8601 theo múi giờ cửa hàng.
                 */
                published_at: string | null;
                /** @description Ngày hiển thị theo định dạng cửa hàng (tiện cho client đơn giản). */
                published_date?: string | null;
                category?: {
                    slug: string;
                    name: string;
                    description?: string | null;
                    url: string;
                    meta_title?: string | null;
                    meta_description?: string | null;
                    /** @description Sanitized HTML when the description contains formatting. */
                    description_html?: string;
                } | null;
                html: string;
                meta_title?: string | null;
                meta_description?: string | null;
                products: components["schemas"]["product-card.v1"][];
            };
        };
        /**
         * Khối trang chủ cms_latest_posts
         * @description Bài viết mới nhất (`GET /pages/home`, G15).
         */
        cms_latest_posts: {
            title: string;
            posts: components["schemas"]["post-summary"][];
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

// Sinh bởi `npm run api:types` từ ./api — không sửa tay.
export interface paths {
    "/lookbooks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Lookbook đang hiện */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    /** @description Mặc định theo cấu hình, tối đa 48. */
                    per_page?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Trang lookbook. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["lookbooks"];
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
    "/lookbooks/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Chi tiết lookbook */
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
                /** @description Lookbook kèm ảnh và các liên kết sản phẩm đang hiển thị của từng ảnh. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["lookbook"];
                    };
                };
                /** @description Không có hoặc đang ẩn */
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
        "block.lookbook_latest": components["schemas"]["lookbook_latest"];
        /** Lookbook (tóm tắt) */
        "lookbook-summary": {
            slug: string;
            name: string;
            cover_url: string | null;
            url: string;
            images_count: number;
        };
        /** GET /lookbooks */
        lookbooks: {
            data: components["schemas"]["lookbook-summary"][];
            meta: {
                page: number;
                per_page: number;
                total: number;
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
        /** GET /lookbooks/{slug} */
        lookbook: {
            data: {
                slug: string;
                /** @description Slug theo ngôn ngữ: mã ngôn ngữ → slug (để dựng hreflang); chưa dịch thì là slug gốc. */
                slugs: {
                    [key: string]: string;
                };
                /** @description Ngôn ngữ đã có nội dung. Ngôn ngữ đang xem không nằm trong danh sách → response đang trả bản mặc định. */
                locales: string[];
                name: string;
                description_html?: string | null;
                meta_title?: string | null;
                meta_description?: string | null;
                cover_url?: string | null;
                images: {
                    url: string;
                    full_url: string;
                    srcset?: string | null;
                    alt?: string | null;
                    width?: number | null;
                    height?: number | null;
                    products: {
                        name: string;
                        url: string;
                    }[];
                }[];
                category: {
                    name: string;
                    url: string;
                } | null;
                url: string;
                responsive_image?: components["schemas"]["responsive-image.v1"];
            };
        };
        /**
         * Khối trang chủ lookbook_latest
         * @description Lookbook mới nhất (`GET /pages/home`, G15).
         */
        lookbook_latest: {
            title: string;
            lookbooks: components["schemas"]["lookbook-summary"][];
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

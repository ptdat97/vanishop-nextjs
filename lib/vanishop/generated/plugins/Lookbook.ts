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
                /** @description Không có hoặc đang ẩn (lỗi theo error.v1 của Core: docs/api/schemas/integration/error.v1.json) */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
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
        /** GET /lookbooks */
        lookbooks: {
            data: {
                slug: string;
                name: string;
                cover_url: string | null;
                url: string;
                images_count: number;
            }[];
            meta: {
                page: number;
                per_page: number;
                total: number;
            };
        };
        /** GET /lookbooks/{slug} */
        lookbook: {
            data: {
                slug: string;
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

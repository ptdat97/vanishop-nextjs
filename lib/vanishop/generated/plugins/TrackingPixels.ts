// Sinh bởi `npm run api:types` từ ./api — không sửa tay.
export interface paths {
    "/config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Cấu hình đo lường phía trình duyệt */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Cấu hình, URL script và chữ thanh đồng ý. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["config"];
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
        /** GET /config */
        config: {
            data: {
                /** @description In nguyên vào <script type="application/json" id="vani-tracking-config">; null khi chưa cấu hình mã nào. */
                config: {
                    meta: string | null;
                    ga4: string | null;
                    gtm: string | null;
                    /** @enum {string} */
                    consent: "banner" | "custom" | "none";
                    consent_expression: string | null;
                    cookie: string;
                    currency_exponent: number;
                    debug: boolean;
                } | null;
                /** @description URL tracking.js (dùng chung với Blade); null khi config null. */
                script_url: string | null;
                /** @description Chữ thanh đồng ý cookie theo ngôn ngữ. */
                consent_text: string;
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
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;

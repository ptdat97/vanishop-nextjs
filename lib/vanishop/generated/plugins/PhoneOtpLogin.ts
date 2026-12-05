// Sinh bởi `npm run api:types` từ ./api — không sửa tay.
export interface paths {
    "/otp/request": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Gửi mã OTP tới SĐT */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        phone: string;
                    };
                };
            };
            responses: {
                /** @description Kênh đã gửi và thời hạn mã. */
                202: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["otp-requested"];
                    };
                };
                /** @description Dữ liệu sai, SĐT không hợp lệ hoặc không có kênh gửi mã (lỗi theo error.v1 của Core: docs/api/schemas/integration/error.v1.json) */
                422: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Yêu cầu mã quá nhiều lần (lỗi theo error.v1 của Core: docs/api/schemas/integration/error.v1.json) */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/otp/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Đăng nhập bằng mã OTP (SĐT chưa có hồ sơ → tạo tài khoản; hồ sơ khách vãng lai → nhận lại lịch sử đơn) */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        phone: string;
                        code: string;
                        device?: string | null;
                    };
                };
            };
            responses: {
                /** @description Khách + token Bearer. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["customer-session"];
                    };
                };
                /** @description Mã sai hoặc hết hạn (lỗi theo error.v1 của Core: docs/api/schemas/integration/error.v1.json) */
                422: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Thử quá nhiều lần (lỗi theo error.v1 của Core: docs/api/schemas/integration/error.v1.json) */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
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
        /** POST /otp/request */
        "otp-requested": {
            data: {
                channel: string;
                expires_in: number;
            };
        };
        /** Khách hàng */
        "customer.v1": {
            id: string;
            phone: string | null;
            email: string | null;
            /** @description Email đã xác minh qua link (0.5.32); false khi vừa đổi email — gửi lại bằng POST /me/email/verification. */
            email_verified?: boolean;
            full_name: string | null;
            birth_date: string | null;
            gender: string | null;
            registered: boolean;
            has_password: boolean;
            preferred_locale: string | null;
        };
        /** Đăng nhập: khách + token Bearer */
        "customer-session": {
            data: components["schemas"]["customer.v1"];
            meta: {
                token: string;
                token_type: string;
                /** @description `registered` khi POST /auth/register tạo tài khoản ngay (0.5.114) */
                status?: string;
                /** @description Có khi request gửi `cart_id` (+ `X-Vani-Cart-Token`): id giỏ của khách sau khi gộp giỏ vãng lai (0.5.160, G29). */
                cart_id?: string;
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

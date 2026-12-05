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
                /** @description Bearer sai hoặc hết hạn (lỗi theo error.v1 của Core). */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Giỏ không tồn tại, sai token giỏ, hoặc không phải giỏ của khách đăng nhập (lỗi theo error.v1 của Core). */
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
                /** @description Chưa đăng nhập (lỗi theo error.v1 của Core: docs/api/schemas/integration/error.v1.json) */
                401: {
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
        offers: {
            data: {
                code: string;
                title: string;
                description: string;
                conditions: string[];
                expires_at: string | null;
                remaining: number | null;
                personal: boolean;
            }[];
        };
        wallet: {
            data: {
                code: string;
                title: string;
                description: string;
                conditions: string[];
                expires_at: string | null;
                remaining: number | null;
                personal: boolean;
                applicable: boolean;
                applied: boolean;
                discount: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                message: string | null;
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
                    expires_at: string | null;
                    remaining: number | null;
                    personal: boolean;
                }[];
                used: {
                    code: string;
                    title: string;
                    description: string;
                    conditions: string[];
                    expires_at: string | null;
                    remaining: number | null;
                    personal: boolean;
                }[];
                expired: {
                    code: string;
                    title: string;
                    description: string;
                    conditions: string[];
                    expires_at: string | null;
                    remaining: number | null;
                    personal: boolean;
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

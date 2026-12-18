// Sinh bởi `npm run api:types` từ ./api — không sửa tay.
export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        "extension.product": components["schemas"]["product"];
        product: {
            /** @description SKU đã hết hàng thật và còn suất đặt trước: `<variant id>` → ngày dự kiến có hàng `Y-m-d`, null khi chưa có ngày. */
            variants: {
                [key: string]: string | null;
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

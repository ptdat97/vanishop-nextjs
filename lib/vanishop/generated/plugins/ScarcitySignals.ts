// Sinh bởi `npm run api:types` từ ./api — không sửa tay.
export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        "extension.product": components["schemas"]["product"];
        "extension.product_card": components["schemas"]["product_card"];
        product: {
            /** @description SKU sắp hết: `<variant id>` → số còn bán được (chỉ SKU có 0 < còn lại ≤ ngưỡng). */
            low_stock: {
                [key: string]: number;
            };
            /** @description Ngưỡng "sắp hết" áp cho sản phẩm. */
            threshold: number;
            /** @description Đã bán `count` trong `days` ngày; null khi tắt hoặc chưa đạt mức tối thiểu. */
            sold: {
                count: number;
                days: number;
            } | null;
        };
        product_card: {
            /** @description Tổng số bán được của sản phẩm còn ít (hiện nhãn "Sắp hết"). */
            low_stock: boolean;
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

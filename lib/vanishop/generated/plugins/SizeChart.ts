// Sinh bởi `npm run api:types` từ ./api — không sửa tay.
export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        "extension.product": components["schemas"]["product"];
        product: {
            id: number;
            name: string;
            /** @description Đơn vị của số trong bảng (`cm`, `inch`…). */
            unit: string;
            /** @description Đơn vị thứ hai khách chọn xem; null khi chỉ có một đơn vị. */
            display_unit: string | null;
            /** @description Nội dung bảng size theo thứ tự biên tập. */
            blocks: ({
                /** @constant */
                type: "image";
                url: string;
                alt: string;
            } | {
                /** @constant */
                type: "text";
                /** @description HTML đã làm sạch. */
                html: string;
            } | {
                /** @constant */
                type: "table";
                /** @description Hàng đầu và cột đầu là tiêu đề. */
                rows: string[][];
                /** @description Cùng bảng theo `display_unit`; null khi chỉ có một đơn vị. */
                converted: string[][] | null;
            })[];
            /** @description Luật gợi ý size theo chiều cao (cm) và cân nặng (kg); null khi tắt. */
            advisor: {
                rules: {
                    size: string;
                    height_min: number;
                    height_max: number;
                    weight_min: number;
                    weight_max: number;
                    note: string;
                }[];
            } | null;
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

// Sinh bởi `npm run api:types` từ ./api — không sửa tay.
export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        "extension.order": components["schemas"]["order"];
        /** @description Hoá đơn đã phát hành của đơn. */
        order: {
            invoices: {
                /** @enum {string} */
                kind: "original" | "adjustment" | "replacement";
                number: string | null;
                template_code: string | null;
                series: string | null;
                /** Format: date-time */
                issued_at: string | null;
                /** @description Tổng tiền hoá đơn theo đơn vị nhỏ nhất; âm với hoá đơn điều chỉnh. */
                total: number;
                lookup_code: string | null;
                lookup_url: string | null;
            }[];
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

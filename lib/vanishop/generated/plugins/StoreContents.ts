// Sinh bởi `npm run api:types` từ ./api — không sửa tay.
export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        "extension.store": components["schemas"]["store"];
        "extension.product": components["schemas"]["product"];
        "extension.category": components["schemas"]["banner"];
        "extension.brand": components["schemas"]["banner"];
        "extension.collection": components["schemas"]["banner"];
        /** @description Thanh thông báo đang hiệu lực. */
        store: {
            announcement: {
                /** @description Các dòng HTML nội dòng đã làm sạch. */
                lines: string[];
                pause_ms: number;
                fade_ms: number;
                /** @description Màu nền `#rrggbb`; null dùng màu của theme. */
                bg: string | null;
                /** @description Màu chữ `#rrggbb`; null dùng màu của theme. */
                fg: string | null;
                /** @description Thời điểm ngừng hiện, Unix timestamp (giây); null khi không hẹn. */
                until: number | null;
            };
        };
        product: {
            /** @description Điểm nổi bật theo ngôn ngữ. */
            highlights: string[];
            /** @description HTML hộp ưu đãi dùng chung; null khi tắt hoặc sản phẩm chọn ẩn. */
            promo_box: string | null;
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
        /** @description Banner đầu trang; không có khoá plugin khi đối tượng không có banner đang bật. */
        banner: {
            banner: {
                title: string | null;
                /** @description HTML đã làm sạch. */
                html: string | null;
                button_text: string | null;
                button_url: string | null;
                responsive_image: components["schemas"]["responsive-image.v1"];
                desktop: string | null;
                desktop_srcset: string;
                /** @description Không có ảnh mobile riêng thì là ảnh desktop. */
                mobile: string | null;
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

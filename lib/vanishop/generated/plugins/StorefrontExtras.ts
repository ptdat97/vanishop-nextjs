// Sinh bởi `npm run api:types` từ ./api — không sửa tay.
export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        "block.extras_banner_grid": components["schemas"]["extras_banner_grid"];
        "block.extras_bestsellers": components["schemas"]["extras_bestsellers"];
        "block.extras_category_grid": components["schemas"]["extras_category_grid"];
        "block.extras_featured_collection": components["schemas"]["extras_featured_collection"];
        "block.extras_features": components["schemas"]["extras_features"];
        "block.extras_markdown": components["schemas"]["extras_markdown"];
        "block.extras_product_tabs": components["schemas"]["extras_product_tabs"];
        "block.extras_slideshow": components["schemas"]["extras_slideshow"];
        "block.extras_video_hero": components["schemas"]["extras_video_hero"];
        "block.hero": components["schemas"]["hero"];
        "block.rich_text": components["schemas"]["rich_text"];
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
        /**
         * Khối trang chủ extras_banner_grid
         * @description Lưới banner 1–4 ô.
         */
        extras_banner_grid: {
            /** @enum {integer} */
            layout: 1 | 2 | 3 | 4;
            cells: {
                /** @description URL ảnh từ Thư viện ảnh. */
                image: string;
                srcset: string | null;
                title: string;
                /** @description Đường dẫn an toàn (nội bộ hoặc http(s)); rỗng khi không có. */
                link: string;
                /** @description `link`, hoặc `#` khi rỗng. */
                href: string;
                /** @description Ô rộng cả khung. */
                wide: boolean;
                /** @description [khung px, cột desktop, cột mobile] cho thuộc tính `sizes`. */
                image_layout: number[];
                responsive_image?: components["schemas"]["responsive-image.v1"];
            }[];
        };
        /**
         * Thẻ sản phẩm
         * @description Một sản phẩm trong danh sách. Plugin có thể thêm `extensions.<plugin id>`.
         */
        "product-card.v1": {
            id: number;
            slug: string;
            locales?: string[];
            product_code: string;
            name: string | null;
            brand: {
                id: number;
                slug: string;
                name: string;
            } | null;
            image_url: string | null;
            image_srcset?: string | null;
            /** @description Ảnh tĩnh thứ hai của thẻ, ưu tiên ảnh chung theo thứ tự, sau đó đến ảnh SKU đang bán. Chỉ có khi tìm được ảnh khác ảnh bìa. */
            hover_image?: {
                url: string;
                srcset?: string | null;
            };
            colors: {
                code: string;
                name?: string | null;
                hex?: string | null;
                family: string;
                image_url?: string | null;
            }[];
            /** @description Khoảng giá của sản phẩm; null khi chưa có giá hoặc giá bị ẩn với người xem (`price_hidden`). */
            price: {
                min: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                max: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                compare_at: {
                    amount: number;
                    currency: string;
                    formatted: string;
                } | null;
                discount_percent: number | null;
                /** @description Mã bảng giá đã cho ra giá của các SKU (vd. bảng giá chiến dịch), để client/plugin gắn nhãn theo bảng giá. */
                price_list_codes?: string[];
            } | null;
            price_hidden: boolean;
            in_stock: boolean;
            /**
             * @description Trạng thái để ghi nhãn thẻ; null khi không có SKU đang bán. `not_in_market` = sản phẩm chưa bán ở thị trường đang xem (chưa SKU nào có giá ở tiền tệ đó): không ghi hết hàng. Mức `low_stock` chỉ có ở trang chi tiết.
             * @enum {string|null}
             */
            availability_status: "in_stock" | "out_of_stock" | "not_in_market" | null;
            /** @description Dữ liệu do plugin bổ sung qua StorefrontEnricher (resource `product_card`): `<plugin id>` → dữ liệu của plugin (schema: `components.schemas["extension.<resource>"]` trong `openapi.json` của plugin). Không có plugin nào bổ sung thì không có khoá này. */
            extensions?: {
                [key: string]: unknown;
            };
        };
        /**
         * Khối trang chủ extras_bestsellers
         * @description Sản phẩm bán chạy (bù bằng hàng mới khi thiếu).
         */
        extras_bestsellers: {
            title: string;
            products: components["schemas"]["product-card.v1"][];
        };
        /**
         * Khối trang chủ extras_category_grid
         * @description Lưới danh mục đã chọn.
         */
        extras_category_grid: {
            title: string;
            categories: {
                id: number;
                name: string;
                slug: string;
                image_url?: string | null;
            }[];
        };
        /**
         * Khối trang chủ extras_featured_collection
         * @description Bộ sưu tập nổi bật; `url` null và `products` rỗng khi bộ sưu tập không còn.
         */
        extras_featured_collection: {
            title: string;
            url: string | null;
            description_html?: string;
            description: string;
            image: {
                url: string;
                srcset: string | null;
                width: number | null;
                height: number | null;
            } | null;
            alt: string;
            products: components["schemas"]["product-card.v1"][];
            responsive_image?: components["schemas"]["responsive-image.v1"];
        };
        /**
         * Khối trang chủ extras_features
         * @description Dải cam kết (icon + tiêu đề).
         */
        extras_features: {
            items: {
                icon: string;
                /** @description Thuộc tính `d` của path SVG 24×24. */
                icon_path: string;
                title: string;
                text: string;
            }[];
        };
        /**
         * Khối trang chủ extras_markdown
         * @description Văn bản Markdown đã chuyển sang HTML an toàn.
         */
        extras_markdown: {
            title: string;
            html: string;
        };
        /**
         * Khối trang chủ extras_product_tabs
         * @description Sản phẩm theo tab; tab không có sản phẩm bị bỏ.
         */
        extras_product_tabs: {
            title: string;
            tabs: {
                label: string;
                products: components["schemas"]["product-card.v1"][];
            }[];
        };
        /**
         * Khối trang chủ extras_slideshow
         * @description Trình chiếu ảnh.
         */
        extras_slideshow: {
            slides: {
                image: string;
                srcset: string;
                title: string;
                text: string;
                link: string;
                label: string;
                responsive_image?: components["schemas"]["responsive-image.v1"];
            }[];
            multiple: boolean;
            /** @description Giây giữa hai slide (0–30). */
            interval: number;
        };
        /**
         * Khối trang chủ extras_video_hero
         * @description Video đầu trang.
         */
        extras_video_hero: {
            video: {
                src: string;
                /** @description MIME, vd. video/mp4. */
                type: string;
            };
            videoMobile: {
                src: string;
                /** @description MIME, vd. video/mp4. */
                type: string;
            } | null;
            poster: string;
            title: string;
            text: string;
            ctaLabel: string;
            ctaUrl: string;
            autoplay: boolean;
            loop: boolean;
            responsive_image?: components["schemas"]["responsive-image.v1"];
        };
        /**
         * Khối trang chủ hero
         * @description Ảnh lớn đầu trang (plugin vani.storefront-extras; mã giữ từ khi là khối Core, trước 0.5.184). Chuỗi rỗng khi chưa nhập; khoá camelCase giữ như dữ liệu view của theme (v1 không đổi tên).
         */
        hero: {
            title: string;
            subtitle: string;
            /** @description URL ảnh rộng 1600px; rỗng khi chưa chọn ảnh. */
            imageUrl: string;
            imageSrcset: string;
            linkLabel: string;
            /** @description Chỉ đường dẫn nội bộ (`/…`) hoặc http(s); giá trị khác thành chuỗi rỗng. */
            linkUrl: string;
            responsive_image?: components["schemas"]["responsive-image.v1"];
        };
        /**
         * Khối trang chủ rich_text
         * @description Văn bản (plugin vani.storefront-extras; mã giữ từ khi là khối Core, trước 0.5.184).
         */
        rich_text: {
            title: string;
            /** @description HTML an toàn do Core dựng từ nội dung đã nhập. */
            bodyHtml: string;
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

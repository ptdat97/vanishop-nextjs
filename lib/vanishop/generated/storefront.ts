// Sinh bởi `npm run api:types` từ ./api — không sửa tay.
export interface paths {
    "/robots": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Quy tắc robots.txt của storefront */
        get: operations["storefrontRobots"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/sitemap": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Sitemap công khai hoặc một phần của sitemap index */
        get: operations["storefrontSitemap"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Thông tin cửa hàng ("vỏ" trang) */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Tên, ngôn ngữ, tiền tệ, ẩn giá, vị trí menu, đầu/chân trang. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["store"];
                    };
                };
                429: components["responses"]["RateLimited"];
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
    "/store/theme-settings/schema": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * JSON Schema của cài đặt theme (`theme.settings` của `GET /store`)
         * @description Sinh từ khai báo `settings` trong theme.json của theme đang bật (0.5.171, G10): mỗi nhóm/trường có khoá, kiểu, nhãn (`title`), gợi ý (`description`); chuỗi có `maxLength`, `format` `uri`/`email`. Chỉ dùng từ khoá JSON Schema chuẩn. Theme không khai báo cài đặt → `theme: null`, schema không có thuộc tính.
         */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Tên theme và JSON Schema (draft 2020-12). */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["theme-settings-schema"];
                    };
                };
                429: components["responses"]["RateLimited"];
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
    "/menus/{location}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Menu đã xuất bản của một vị trí */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Mã vị trí menu (`store.menu_locations[].code`). */
                    location: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Các mục menu và meta.title tùy chọn của cột chân trang đã xuất bản. Menu chưa xuất bản trả data rỗng. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["menu"];
                    };
                };
                404: components["responses"]["NotFound"];
                429: components["responses"]["RateLimited"];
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
    "/pages/home": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Trang chủ dựng bằng khối */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description [{type, data}] hoặc null. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["home"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                429: components["responses"]["RateLimited"];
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
    "/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Cây danh mục */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Danh mục gốc kèm con. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["categories"];
                    };
                };
                429: components["responses"]["RateLimited"];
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
    "/categories/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Một danh mục kèm breadcrumb */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Slug theo ngôn ngữ của request. */
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Danh mục. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["category"];
                    };
                };
                /** @description `storefront.slug_moved`: slug đã đổi, `details.slug` là slug hiện tại — client chuyển hướng 301 (trang Blade làm vậy). Không tìm thấy: `http.404`. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["error.v1"];
                    };
                };
                429: components["responses"]["RateLimited"];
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
    "/brands": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Thương hiệu đang hiện */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Danh sách thương hiệu. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["brands"];
                    };
                };
                429: components["responses"]["RateLimited"];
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
    "/brands/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Một thương hiệu */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Slug theo ngôn ngữ của request. */
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Thương hiệu. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["brand"];
                    };
                };
                /** @description `storefront.slug_moved`: slug đã đổi, `details.slug` là slug hiện tại — client chuyển hướng 301 (trang Blade làm vậy). Không tìm thấy: `http.404`. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["error.v1"];
                    };
                };
                429: components["responses"]["RateLimited"];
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
    "/collections": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Bộ sưu tập đang hiện
         * @description Trang tất cả bộ sưu tập: tên, mô tả ngắn, ảnh bìa, theo thứ tự ở Admin. Sản phẩm bằng GET /products?collection={slug}.
         */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Danh sách bộ sưu tập. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["collections"];
                    };
                };
                429: components["responses"]["RateLimited"];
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
    "/collections/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Nội dung trang bộ sưu tập
         * @description Trả tên, mô tả, SEO, ảnh bìa, slug theo locale.  sản phẩm bằng GET /products?collection={slug}.
         */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Slug theo ngôn ngữ của request. */
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Nội dung đã xuất bản */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["collection"];
                    };
                };
                404: components["responses"]["NotFound"];
                429: components["responses"]["RateLimited"];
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
    "/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Danh sách/tìm kiếm sản phẩm + bộ lọc */
        get: {
            parameters: {
                query?: {
                    /** @description Từ khoá tìm kiếm (không phân biệt dấu). Có `q` thì không dùng cache trang. */
                    q?: string;
                    /** @description Slug danh mục. */
                    category?: string;
                    /** @description Slug bộ sưu tập (`/collections/{slug}` → `data.slug`). */
                    collection?: string;
                    /** @description Slug thương hiệu, nhiều giá trị nối bằng dấu phẩy (OR). */
                    brand?: string;
                    /** @description Lọc theo tuỳ chọn (ADR-045): `opt[<mã loại>]=<giá trị>,<giá trị>`; loại ô màu lọc theo nhóm màu, loại khác theo mã giá trị. */
                    opt?: {
                        [key: string]: string;
                    };
                    /** @description Lọc theo thuộc tính spec: `attr[<mã>]=<giá trị>,<giá trị>`. */
                    attr?: {
                        [key: string]: string;
                    };
                    /** @description Giá bán tối thiểu (giá thấp nhất khách vãng lai thấy lúc này, gồm sale/chiến dịch đang chạy), đơn vị nhỏ nhất của tiền tệ. */
                    price_min?: number;
                    /** @description Giá bán tối đa (như `price_min`), đơn vị nhỏ nhất của tiền tệ. */
                    price_max?: number;
                    sort?: "newest" | "code" | "price_asc" | "price_desc";
                    page?: number;
                    per_page?: number;
                    /** @description Thẻ sản phẩm theo id (tối đa 30, giữ thứ tự); bỏ qua bộ lọc khác, `meta.facets = null`. */
                    ids?: string;
                };
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Thẻ sản phẩm, facet, bộ lọc. Thẻ có hover_image tùy chọn khi có ảnh thứ hai. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["products"];
                    };
                };
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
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
    "/products/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Chi tiết sản phẩm */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Slug theo ngôn ngữ của request. */
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Sản phẩm với biến thể, giá, mức tồn và ảnh chung nếu đã cấu hình. Hai trường HTML tùy chọn cho mô tả và hướng dẫn bảo quản giữ nguyên trường văn bản hiện tại. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["product"];
                    };
                };
                /** @description `storefront.slug_moved`: slug đã đổi, `details.slug` là slug hiện tại — client chuyển hướng 301 (trang Blade làm vậy). Không tìm thấy: `http.404`. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["error.v1"];
                    };
                };
                /** @description `storefront.product_discontinued`: sản phẩm ngừng bán (kể cả mở bằng slug cũ); `details.name`, `details.category_slug` (null khi không có danh mục) để gợi ý qua `GET /products?category=`. */
                410: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["error.v1"];
                    };
                };
                429: components["responses"]["RateLimited"];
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
    "/products/views": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Ghi lượt xem sản phẩm (beacon)
         * @description Miễn CSRF. viewer_id (32 ký tự hex ngẫu nhiên) dùng để lọc trùng khi gửi cùng nguồn có phiên hoặc qua proxy dành riêng cho BFF được khai báo trong VANI_TRUSTED_PROXIES và VANI_STOREFRONT_VIEWER_PROXIES. Dự phòng dùng phiên hoặc IP và trình duyệt.
         */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "multipart/form-data": {
                        product_id: number;
                        viewer_id?: string;
                    };
                };
            };
            responses: {
                /** @description Không có nội dung. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/search/suggestions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Gợi ý khi gõ tìm kiếm */
        get: {
            parameters: {
                query: {
                    /** @description Từ khoá; dưới 2 ký tự → danh sách rỗng. */
                    q: string;
                    /** @description Số sản phẩm tối đa (mặc định 5). */
                    limit?: number;
                };
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Sản phẩm, danh mục, thương hiệu. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["suggestions"];
                    };
                };
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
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
    "/address/provinces": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Tỉnh/thành theo danh mục địa giới */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Không có danh mục → data rỗng. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["divisions"];
                    };
                };
                429: components["responses"]["RateLimited"];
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
    "/address/provinces/{province}/wards": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Phường/xã của một tỉnh */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Mã tỉnh/thành (`/address/provinces`). */
                    province: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Phường/xã. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["divisions"];
                    };
                };
                404: components["responses"]["NotFound"];
                429: components["responses"]["RateLimited"];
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
    "/carts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Tạo giỏ */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Giỏ + token (chỉ trả một lần). */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["cart-created"];
                    };
                };
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/carts/{cart}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Xem giỏ */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của giỏ (`data.id` khi tạo giỏ). */
                    cart: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Giỏ. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["cart"];
                    };
                };
                403: components["responses"]["Forbidden"];
                404: components["responses"]["NotFound"];
                429: components["responses"]["RateLimited"];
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
    "/carts/{cart}/lines": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Thêm dòng */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của giỏ (`data.id` khi tạo giỏ). */
                    cart: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @description Bắt buộc khi không gửi `items`. */
                        variant_id?: number;
                        /** @description Thêm nhiều món một lần (vd. cả combo — 0.5.169, G39): tất cả hoặc không món nào (`Carts::addLines`), như Blade. Gửi `items` thì bỏ qua `variant_id`, `quantity`, `buy_now`, `axis`. */
                        items?: {
                            variant_id: number;
                            quantity?: number | null;
                        }[] | null;
                        /** @description Mặc định 1; cộng dồn nếu biến thể đã có trong giỏ. */
                        quantity?: number | null;
                        /** @description Mua ngay: chỉ chọn dòng vừa thêm để thanh toán. */
                        buy_now?: boolean | null;
                        /** @description Giá trị trục đầu đang chọn ở trang sản phẩm `{"<mã loại>": "<mã giá trị>"}`; biến thể phải mang đúng giá trị đó. */
                        axis?: {
                            [key: string]: string;
                        } | null;
                    };
                };
            };
            responses: {
                /** @description Giỏ sau khi thêm. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["cart"];
                    };
                };
                403: components["responses"]["Forbidden"];
                404: components["responses"]["NotFound"];
                409: components["responses"]["Conflict"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/carts/{cart}/lines/{line}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Xoá dòng */
        delete: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của giỏ (`data.id` khi tạo giỏ). */
                    cart: string;
                    /** @description Id dòng giỏ (`lines[].id`). */
                    line: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Giỏ. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["cart"];
                    };
                };
                403: components["responses"]["Forbidden"];
                404: components["responses"]["NotFound"];
                429: components["responses"]["RateLimited"];
            };
        };
        options?: never;
        head?: never;
        /** Đặt số lượng (0 = xoá) */
        patch: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của giỏ (`data.id` khi tạo giỏ). */
                    cart: string;
                    /** @description Id dòng giỏ (`lines[].id`). */
                    line: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @description 0 = xoá dòng. */
                        quantity: number;
                    };
                };
            };
            responses: {
                /** @description Giỏ. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["cart"];
                    };
                };
                403: components["responses"]["Forbidden"];
                404: components["responses"]["NotFound"];
                409: components["responses"]["Conflict"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        trace?: never;
    };
    "/carts/{cart}/market": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Đổi nước giao của giỏ */
        put: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của giỏ (`data.id` khi tạo giỏ). */
                    cart: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @description Mã nước ISO 3166-1, thuộc một thị trường đang bật (`GET /store` → `market.options`). Khác tiền tệ với giỏ thì cả giỏ được tính lại. */
                        country: string;
                    };
                };
            };
            responses: {
                /** @description Giỏ. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["cart"];
                    };
                };
                403: components["responses"]["Forbidden"];
                404: components["responses"]["NotFound"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/carts/{cart}/selection": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Chọn dòng để thanh toán */
        put: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của giỏ (`data.id` khi tạo giỏ). */
                    cart: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description Mặc định `only`.
                         * @enum {string}
                         */
                        mode?: "only" | "select" | "deselect";
                        line_ids: number[];
                        checkout?: boolean | null;
                    };
                };
            };
            responses: {
                /** @description Giỏ. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["cart"];
                    };
                };
                403: components["responses"]["Forbidden"];
                404: components["responses"]["NotFound"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/carts/{cart}/vouchers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Đặt mã giảm giá của giỏ */
        put: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của giỏ (`data.id` khi tạo giỏ). */
                    cart: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @description Thay toàn bộ danh sách; rỗng = bỏ mã. */
                        voucher_codes: string[];
                    };
                };
            };
            responses: {
                /** @description Giỏ + mã bị từ chối. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["cart-vouchers"];
                    };
                };
                403: components["responses"]["Forbidden"];
                404: components["responses"]["NotFound"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/checkout/{cart}/quote": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Tính tổng
         * @description Không ghi gì. Gửi cùng `extra` sẽ gửi khi đặt hàng: trường của plugin có thể đổi tổng tiền (vd. dùng điểm thưởng), nên tính lại mỗi khi khách đổi trường trong `extra_fields`; thiếu thì đặt hàng trả 409 `checkout.totals_changed`. `extra_fields` có thể khác nhau giữa các lần tính.
         */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của giỏ (`data.id` khi tạo giỏ). */
                    cart: string;
                };
                cookie?: never;
            };
            requestBody?: components["requestBodies"]["CheckoutQuote"];
            responses: {
                /** @description Báo giá. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["quote"];
                    };
                };
                403: components["responses"]["Forbidden"];
                404: components["responses"]["NotFound"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/checkout/{cart}/orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Đặt hàng
         * @description Header `Idempotency-Key` bắt buộc.
         */
        post: {
            parameters: {
                query?: never;
                header: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                    /** @description Khoá idempotency (ADR-014), 8–128 ký tự `[A-Za-z0-9_-]`. Gửi lại cùng khoá + cùng thân → response đã lưu + `Idempotent-Replayed: true`; cùng khoá khác thân → 409 `idempotency.conflict`. */
                    "Idempotency-Key": components["parameters"]["IdempotencyKey"];
                };
                path: {
                    /** @description Id công khai của giỏ (`data.id` khi tạo giỏ). */
                    cart: string;
                };
                cookie?: never;
            };
            requestBody: components["requestBodies"]["CheckoutOrder"];
            responses: {
                /** @description Đơn vừa đặt (+ header Idempotent-Replayed khi gửi lại). */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["order-placed"];
                    };
                };
                400: components["responses"]["BadRequest"];
                403: components["responses"]["Forbidden"];
                404: components["responses"]["NotFound"];
                409: components["responses"]["Conflict"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/track": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Tra cứu đơn theo số đơn + SĐT */
        get: {
            parameters: {
                query: {
                    /** @description Mã đơn. */
                    number: string;
                    /** @description Số điện thoại đặt hàng. */
                    phone: string;
                };
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Đơn. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["order"];
                    };
                };
                404: components["responses"]["NotFound"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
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
    "/orders/{order}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Xem đơn */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của đơn (ULID). */
                    order: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Đơn. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["order"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                404: components["responses"]["NotFound"];
                429: components["responses"]["RateLimited"];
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
    "/orders/{order}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Khách huỷ đơn */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của đơn (ULID). */
                    order: string;
                };
                cookie?: never;
            };
            requestBody: components["requestBodies"]["CustomerOrderCancellation"];
            responses: {
                /** @description Đơn sau khi huỷ. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["order"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                404: components["responses"]["NotFound"];
                409: components["responses"]["Conflict"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{order}/received": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Khách xác nhận đã nhận hàng */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của đơn (ULID). */
                    order: string;
                };
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": {
                        /** @description Không đổi trả đơn này. */
                        waive_returns?: boolean;
                    };
                };
            };
            responses: {
                /** @description Đơn. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["order"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                404: components["responses"]["NotFound"];
                409: components["responses"]["Conflict"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{order}/payment/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Thanh toán lại */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của đơn (ULID). */
                    order: string;
                };
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": {
                        /** @description Đổi sang cổng online khác. */
                        gateway?: string | null;
                    };
                };
            };
            responses: {
                /** @description Khoản thanh toán mới. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["payment"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                404: components["responses"]["NotFound"];
                409: components["responses"]["Conflict"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{order}/returns/form": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Dữ liệu form đổi/trả
         * @description 0.5.165 (G37): dòng còn đổi/trả được kèm lựa chọn đổi size/màu cùng mẫu (còn hàng hay không), lý do đổi trả đang bật, hạn — cùng dữ liệu form trên trang đơn Blade. `data: null` khi không còn gì đổi/trả được. Quyền như GET /orders/{order}.
         */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của đơn (ULID). */
                    order: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Dữ liệu form. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["return-form"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                404: components["responses"]["NotFound"];
                429: components["responses"]["RateLimited"];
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
    "/orders/{order}/returns": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Gửi yêu cầu đổi/trả */
        post: {
            parameters: {
                query?: never;
                header: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                    /** @description Khoá idempotency (ADR-014), 8–128 ký tự `[A-Za-z0-9_-]`. Gửi lại cùng khoá + cùng thân → response đã lưu + `Idempotent-Replayed: true`; cùng khoá khác thân → 409 `idempotency.conflict`. */
                    "Idempotency-Key": components["parameters"]["IdempotencyKey"];
                };
                path: {
                    /** @description Id công khai của đơn (ULID). */
                    order: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description Bỏ trống → suy ra từ `exchange_variant_id` (có ở mọi dòng = đổi hàng).
                         * @enum {string|null}
                         */
                        resolution?: "refund" | "exchange" | null;
                        lines: {
                            order_line_id: number;
                            quantity: number;
                            exchange_variant_id?: number | null;
                        }[];
                        /** @description Mã lý do đang bật (Admin → Đổi trả → Lý do đổi trả). */
                        reason_code: string;
                        note?: string | null;
                    };
                    "multipart/form-data": {
                        /**
                         * @description Bỏ trống → suy ra từ `exchange_variant_id` (có ở mọi dòng = đổi hàng).
                         * @enum {string|null}
                         */
                        resolution?: "refund" | "exchange" | null;
                        lines: {
                            order_line_id: number;
                            quantity: number;
                            exchange_variant_id?: number | null;
                        }[];
                        /** @description Mã lý do đang bật (Admin → Đổi trả → Lý do đổi trả). */
                        reason_code: string;
                        note?: string | null;
                        photos?: string[];
                    };
                };
            };
            responses: {
                /** @description Đơn kèm yêu cầu. */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["order"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                404: components["responses"]["NotFound"];
                409: components["responses"]["Conflict"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{order}/returns/{return}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Huỷ yêu cầu đang chờ duyệt */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của đơn (ULID). */
                    order: string;
                    /** @description Id công khai của yêu cầu đổi trả (ULID). */
                    return: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Đơn. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["order"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                404: components["responses"]["NotFound"];
                409: components["responses"]["Conflict"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{order}/returns/{return}/shipped": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Báo đã gửi hàng về */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của đơn (ULID). */
                    order: string;
                    /** @description Id công khai của yêu cầu đổi trả (ULID). */
                    return: string;
                };
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": {
                        tracking_number?: string | null;
                    };
                };
            };
            responses: {
                /** @description Đơn. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["order"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                404: components["responses"]["NotFound"];
                409: components["responses"]["Conflict"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{order}/returns/{return}/photos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Gửi thêm ảnh cho yêu cầu còn mở
         * @description multipart/form-data `photos[]` (jpg/png/webp, ≤ 5 MB/ảnh, tổng ≤ 5 ảnh mỗi yêu cầu). Chỉ khi `returns[].can_add_photos` = true (chờ duyệt/đã duyệt); yêu cầu đã đóng → 422.
         */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của đơn (ULID). */
                    order: string;
                    /** @description Id công khai của yêu cầu đổi trả (ULID). */
                    return: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "multipart/form-data": {
                        photos: string[];
                    };
                };
            };
            responses: {
                /** @description Đơn. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["order"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                404: components["responses"]["NotFound"];
                409: components["responses"]["Conflict"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payments/{gateway}/return": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Return URL của cổng thanh toán (storefront ngoài)
         * @description Khi đặt VANI_STOREFRONT_URL (0.5.164, G1), `PaymentData::$returnUrl` gửi cổng là endpoint này: trình duyệt khách quay về đây sau khi trả tiền ở cổng. VaniShop đọc tham số trả về qua `HandlesReturn` của cổng rồi chuyển hướng 302 về trang đơn của storefront `<VANI_STOREFRONT_URL>/don-hang/{order}?thanh-toan=paid|pending|failed`; không xác định được giao dịch → `<VANI_STOREFRONT_URL>/?thanh-toan=unknown`. Không ghi nhận thanh toán (chỉ callback/IPN đã xác minh mới ghi) — storefront đọc trạng thái qua GET /orders/{order}. Không phải endpoint cho client gọi bằng fetch.
         */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Mã cổng thanh toán (plugin). */
                    gateway: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Chuyển về trang đơn (hoặc trang chủ) của storefront, query `thanh-toan`. Thân rỗng. */
                302: {
                    headers: {
                        Location?: string;
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                429: components["responses"]["RateLimited"];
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
    "/payments/{payment}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Trạng thái khoản thanh toán */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của khoản thanh toán (ULID). */
                    payment: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Khoản thanh toán. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["payment"];
                    };
                };
                404: components["responses"]["NotFound"];
                429: components["responses"]["RateLimited"];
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
    "/auth/register": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Đăng ký (họ tên, email, SĐT, mật khẩu) — tạo ngay hoặc xác minh qua email/OTP theo cài đặt cửa hàng */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        full_name: string;
                        /** Format: email */
                        email: string;
                        phone: string;
                        password: string;
                        password_confirmation: string;
                        marketing_email?: boolean;
                        device?: string | null;
                        /** @description Giỏ vãng lai cần gộp vào tài khoản (kèm header `X-Vani-Cart-Token`). */
                        cart_id?: string | null;
                    };
                };
            };
            responses: {
                /** @description Cửa hàng tự chấp nhận đăng ký: khách + token Bearer (meta.status = registered). */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["customer-session"];
                    };
                };
                /** @description Cần xác minh: đã gửi link tới email (verify_email) hoặc mã tới SĐT (verify_otp). */
                202: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["registration-pending"];
                    };
                };
                404: components["responses"]["NotFound"];
                409: components["responses"]["Conflict"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/register/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Xác minh email (token trong link) → tạo tài khoản, đăng nhập */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        token: string;
                        device?: string | null;
                        /** @description Giỏ vãng lai cần gộp vào tài khoản (kèm header `X-Vani-Cart-Token`). */
                        cart_id?: string | null;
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
                404: components["responses"]["NotFound"];
                409: components["responses"]["Conflict"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/register/verify-otp": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Xác minh SĐT (mã OTP đăng ký) → tạo tài khoản, đăng nhập */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        phone?: string | null;
                        code: string;
                        device?: string | null;
                        /** @description Giỏ vãng lai cần gộp vào tài khoản (kèm header `X-Vani-Cart-Token`). */
                        cart_id?: string | null;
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
                404: components["responses"]["NotFound"];
                409: components["responses"]["Conflict"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/unsubscribe": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Huỷ nhận tin marketing bằng token trong link email — không đăng nhập
         * @description Body `token` lấy từ link `VANI_CUSTOMER_UNSUBSCRIBE_URL` (`{token}`) trong email marketing; không hết hạn. Client hỏi lại khách trước khi gọi (trình quét link của hộp thư không được tự huỷ). Token sai → 422 `customer.unsubscribe_invalid` (0.5.163, G34).
         */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        token: string;
                    };
                };
            };
            responses: {
                /** @description Đã huỷ nhận tin của kênh. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["unsubscribed"];
                    };
                };
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/email/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Xác minh email sau khi đổi email trong hồ sơ (email + token trong link) — không đăng nhập
         * @description Body `email` và `token` (64 ký tự) từ link trong email (hiệu lực 24 giờ, dùng một lần). Sai/hết hạn hoặc email đã đổi tiếp → 422 `customer.email_link_invalid`.
         */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: email */
                        email: string;
                        token: string;
                    };
                };
            };
            responses: {
                /** @description Email đã xác minh. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["email-verified"];
                    };
                };
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Đăng nhập bằng email + mật khẩu */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: email */
                        email: string;
                        password: string;
                        device?: string | null;
                        /** @description Giỏ vãng lai cần gộp vào tài khoản (kèm header `X-Vani-Cart-Token`). */
                        cart_id?: string | null;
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
                401: components["responses"]["Unauthenticated"];
                404: components["responses"]["NotFound"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/password/forgot": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Quên mật khẩu — gửi link đặt lại nếu email là tài khoản (luôn 202) */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: email */
                        email: string;
                    };
                };
            };
            responses: {
                /** @description Đã nhận yêu cầu (không báo email có tồn tại hay không). */
                202: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["email-accepted"];
                    };
                };
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/password/reset": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Đặt mật khẩu mới bằng email + token trong link email (thu hồi mọi phiên) */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: email */
                        email: string;
                        token: string;
                        password: string;
                        password_confirmation: string;
                    };
                };
            };
            responses: {
                /** @description Không có nội dung. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Đăng xuất */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Không có nội dung. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/social": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Nhà cung cấp đăng nhập mạng xã hội đang bật
         * @description Đăng nhập mạng xã hội đang đóng băng (không có nhà cung cấp).
         */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Danh sách. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["social-providers"];
                    };
                };
                429: components["responses"]["RateLimited"];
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
    "/auth/social/{provider}/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Bắt đầu đăng nhập mạng xã hội */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Mã nhà cung cấp đăng nhập (`/auth/social`). */
                    provider: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: uri */
                        redirect_uri: string;
                    };
                };
            };
            responses: {
                /** @description URL chuyển hướng. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["social-start"];
                    };
                };
                404: components["responses"]["NotFound"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/social/{provider}/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Hoàn tất đăng nhập mạng xã hội */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Mã nhà cung cấp đăng nhập (`/auth/social`). */
                    provider: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        state: string;
                        /** @description Tham số nhà cung cấp trả về (vd. `code`). */
                        params: {
                            [key: string]: string | null;
                        };
                        device?: string | null;
                        /** @description Giỏ vãng lai cần gộp vào tài khoản (kèm header `X-Vani-Cart-Token`). */
                        cart_id?: string | null;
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
                401: components["responses"]["Unauthenticated"];
                404: components["responses"]["NotFound"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Hồ sơ khách */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Khách. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["customer"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                429: components["responses"]["RateLimited"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Sửa hồ sơ (một phần) */
        patch: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        full_name?: string;
                        /** Format: email */
                        email?: string | null;
                        /** Format: date */
                        birth_date?: string | null;
                        /** @enum {string|null} */
                        gender?: "female" | "male" | "other" | null;
                    };
                };
            };
            responses: {
                /** @description Khách. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["customer"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                409: components["responses"]["Conflict"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        trace?: never;
    };
    "/me/password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Đặt/đổi mật khẩu
         * @description Thu hồi mọi phiên khác của khách (token khác nhận 401); phiên đang gọi được giữ.
         */
        put: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @description Bắt buộc khi tài khoản đã có mật khẩu. */
                        current_password?: string | null;
                        password: string;
                        password_confirmation: string;
                    };
                };
            };
            responses: {
                /** @description Không có nội dung. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                401: components["responses"]["Unauthenticated"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/email/verification": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Gửi lại link xác minh email
         * @description Email chưa xác minh (vừa đổi/thêm trong hồ sơ — `PATCH /me` tự gửi một lần). Đã xác minh hoặc chưa có email → 409 `customer.email_already_verified`.
         */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Đã gửi link. */
                202: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["email-accepted"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                409: components["responses"]["Conflict"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/addresses": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Sổ địa chỉ */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Địa chỉ. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["addresses"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                429: components["responses"]["RateLimited"];
            };
        };
        put?: never;
        /** Thêm địa chỉ */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody: components["requestBodies"]["Address"];
            responses: {
                /** @description Địa chỉ. */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["address"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/addresses/{address}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Xoá địa chỉ */
        delete: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id địa chỉ trong sổ địa chỉ (`data[].id`). */
                    address: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Không có nội dung. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                401: components["responses"]["Unauthenticated"];
                404: components["responses"]["NotFound"];
                429: components["responses"]["RateLimited"];
            };
        };
        options?: never;
        head?: never;
        /** Sửa địa chỉ (một phần) */
        patch: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id địa chỉ trong sổ địa chỉ (`data[].id`). */
                    address: number;
                };
                cookie?: never;
            };
            requestBody: components["requestBodies"]["Address"];
            responses: {
                /** @description Địa chỉ. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["address"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                404: components["responses"]["NotFound"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        trace?: never;
    };
    "/me/consents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Đồng ý nhận tin */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Theo kênh × mục đích. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["consents"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                429: components["responses"]["RateLimited"];
            };
        };
        /** Đổi đồng ý nhận tin */
        put: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @description Kênh nhận tin (vd. `email`, `sms`, `zalo`). */
                        channel: string;
                        /** @enum {string} */
                        purpose: "marketing";
                        granted: boolean;
                    };
                };
            };
            responses: {
                /** @description Theo kênh × mục đích. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["consents"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Đơn của khách */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    per_page?: number;
                };
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Trang đơn. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["orders-page"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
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
    "/me/orders/{order}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Một đơn của khách */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của đơn (ULID). */
                    order: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Đơn. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["order"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                404: components["responses"]["NotFound"];
                429: components["responses"]["RateLimited"];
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
    "/me/orders/{order}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Huỷ đơn của khách */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path: {
                    /** @description Id công khai của đơn (ULID). */
                    order: string;
                };
                cookie?: never;
            };
            requestBody: components["requestBodies"]["CustomerOrderCancellation"];
            responses: {
                /** @description Đơn. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["order"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                404: components["responses"]["NotFound"];
                409: components["responses"]["Conflict"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/cart": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Giỏ đang mở của khách */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Giỏ. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["cart"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                429: components["responses"]["RateLimited"];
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
    "/me/prices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Giá riêng của khách (thành viên, ẩn giá) */
        get: {
            parameters: {
                query?: {
                    /** @description Id biến thể cần giá thành viên. */
                    "variant_ids[]"?: number[];
                    /** @description Id sản phẩm cần khoảng giá thành viên. */
                    "product_ids[]"?: number[];
                };
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Giá theo variant / khoảng giá theo sản phẩm. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["member-prices"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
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
    "/me/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Xuất dữ liệu cá nhân */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Hồ sơ, địa chỉ, đồng ý, đơn. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["export"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                429: components["responses"]["RateLimited"];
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
    "/me/delete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Kiểm tra xoá tài khoản được không */
        get: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Có xoá được và lý do chặn. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["deletion"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                429: components["responses"]["RateLimited"];
            };
        };
        put?: never;
        /** Xoá tài khoản (nhập lại mật khẩu hoặc mã một lần từ POST /me/delete/code) */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        password?: string | null;
                        /** @description Mã một lần từ `POST /me/delete/code`. */
                        code?: string | null;
                    };
                };
            };
            responses: {
                /** @description Không có nội dung. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                401: components["responses"]["Unauthenticated"];
                409: components["responses"]["Conflict"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/delete/code": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Gửi mã một lần xác nhận xoá tài khoản (email trên hồ sơ, hoặc SMS/ZNS của plugin khi chưa có email) */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                    "X-Vani-Locale"?: components["parameters"]["Locale"];
                    /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                    "X-Vani-Source"?: components["parameters"]["Source"];
                    /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                    "X-Vani-Market"?: components["parameters"]["Market"];
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Đã gửi mã: kênh đã dùng và số giây hiệu lực. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["deletion-code"];
                    };
                };
                401: components["responses"]["Unauthenticated"];
                409: components["responses"]["Conflict"];
                422: components["responses"]["ValidationFailed"];
                429: components["responses"]["RateLimited"];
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
        ResponsiveImage: components["schemas"]["responsive-image.v1"];
        "block.product_grid": components["schemas"]["product_grid.v1"];
        "block.brand_grid": components["schemas"]["brand_grid.v1"];
        /** @description Đầu vào checkout dùng chung cho `quote` và đặt hàng (CheckoutRequestForm). Mã giảm giá lấy từ giỏ (`PUT /carts/{cart}/vouchers`). */
        CheckoutInput: {
            contact?: {
                full_name?: string | null;
                phone?: string | null;
                /** Format: email */
                email?: string | null;
            };
            shipping_address?: {
                province_code?: string | null;
                province_name?: string | null;
                ward_code?: string | null;
                ward_name?: string | null;
                country_code?: string | null;
                city?: string | null;
                region?: string | null;
                postal_code?: string | null;
                street_line?: string | null;
            };
            shipping_method?: string | null;
            payment_method?: string | null;
            note?: string | null;
            /** @description Đồng ý nhận email tiếp thị (ghi đồng ý cho khách). */
            marketing_email?: boolean;
            /** @description Trường bổ sung của plugin: `{"<plugin id>": {"<trường>": giá trị vô hướng}}`, tối đa 20 trường mỗi plugin. Có thể đổi tổng tiền: gửi giống nhau ở `quote` và khi đặt hàng. */
            extra?: {
                [key: string]: Record<string, unknown>;
            } | null;
            /** @description Tổng tiền khách đã thấy (đơn vị nhỏ nhất); lệch tổng thật → 409 `checkout.totals_changed`. */
            expected_total?: number | null;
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
        /** Thông tin cửa hàng ("vỏ" trang) */
        "store.v1": {
            name: string;
            locale: {
                current: string;
                default: string;
                supported: {
                    code: string;
                    label: string;
                }[];
            };
            currency: {
                currency: string;
                exponent: number;
                thousands_separator: string;
                decimal_separator: string;
                symbol: string;
                symbol_first: boolean;
                compact_units: string[];
            };
            /** @description Thị trường đang xem và các nước cửa hàng giao tới (ADR-061). */
            market: {
                current: string;
                options: {
                    country: string;
                    label: string;
                    market: string;
                    currency: string;
                    /** @description Bộ ô địa chỉ của nước này: `false` = tỉnh/phường (nước cửa hàng), `true` = `city`, `region`, `postal_code`. */
                    international: boolean;
                    /** @description `region` bắt buộc khi giao tới nước này. */
                    region_required: boolean;
                    /** @description `postal_code` bắt buộc khi giao tới nước này. */
                    postal_code_required: boolean;
                }[];
            };
            prices: {
                /** @enum {string} */
                visibility: "public" | "members";
                hidden: boolean;
            };
            guest_checkout: boolean;
            popular_searches: string[];
            menu_locations: {
                code: string;
                label: string;
                depth: number;
            }[];
            theme: {
                /** @description Cài đặt theme theo nhóm → trường, đã chọn theo ngôn ngữ. Khoá, kiểu, nhãn theo theme đang bật: `GET /store/theme-settings/schema` (0.5.171, G10). */
                settings: Record<string, unknown>;
            };
            /** @description Plugin đang bật có mặt trên storefront (Storefront API `/x/*`, trang, slot, dữ liệu `extensions`) → cài đặt công khai do plugin khai báo (`storefrontSettings()`); plugin không công khai cài đặt nào có `{}`. Không có khoá = plugin tắt hoặc không có tính năng storefront (0.5.156, G19). */
            plugins: {
                [key: string]: {
                    [key: string]: unknown;
                };
            };
            /** @description Mục plugin thêm vào menu tài khoản khách (`accountPage()` của plugin đang bật), theo `order` rồi nhãn (0.5.163, G3). Storefront ngoài hiện mục cho plugin nó hỗ trợ, dữ liệu lấy qua API `/x/<plugin>`; plugin lạ thì bỏ qua. */
            account_pages: {
                /** @description Id plugin (vd. `vani.wishlist`). */
                plugin: string;
                /** @description Khoá trang trong plugin (vd. `wishlist`). */
                key: string;
                /** @description Nhãn theo ngôn ngữ của request. */
                label: string;
                /** @description Thứ tự (nhỏ trước). */
                order: number;
            }[];
            /** @description Dữ liệu do plugin bổ sung cho cả cửa hàng qua StorefrontEnricher (resource `store`, 0.5.195), vd. `vani.store-contents` → `announcement`: `<plugin id>` → dữ liệu của plugin (schema: `components.schemas["extension.<resource>"]` trong `openapi.json` của plugin). Không có plugin nào bổ sung thì không có khoá này. */
            extensions?: {
                [key: string]: unknown;
            };
        };
        /** GET /store */
        store: {
            data: components["schemas"]["store.v1"];
        };
        /** GET /store/theme-settings/schema */
        "theme-settings-schema": {
            data: {
                /** @description Theme có khai báo cài đặt (theme đang bật hoặc theme cha). */
                theme: string | null;
                /** @description JSON Schema (draft 2020-12) của `theme.settings`: object theo nhóm → object theo trường (`title`, `description`, `type`, `maxLength`, `format`, `enum`). */
                schema: {
                    $schema: string;
                    /** @constant */
                    type: "object";
                    required: string[];
                    /** @constant */
                    additionalProperties: false;
                    properties: {
                        [key: string]: {
                            /** @constant */
                            type: "object";
                            title: string;
                            required: string[];
                            /** @constant */
                            additionalProperties: false;
                            properties: {
                                [key: string]: {
                                    [key: string]: unknown;
                                };
                            };
                        };
                    };
                };
            };
        };
        /** Mục menu */
        "menu-item.v1": {
            label: string;
            url: string | null;
            badge: string | null;
            image_url: string | null;
            /** @description Mục con, cùng hình dạng. */
            children: components["schemas"]["menu-item.v1"][];
            image_mobile_url?: string;
            /**
             * @description Mục cấp 1 hiển thị kiểu mega-menu. Không có khoá này = kiểu thường.
             * @enum {string}
             */
            display?: "mega";
            /** @description Banner ảnh của mega-menu, chỉ có khi `display` là `mega`. */
            banners?: {
                /** @description Chữ in dưới ảnh; null = không in. */
                label: string | null;
                alt: string;
                url: string | null;
                image: components["schemas"]["image-source.v1"];
            }[];
        };
        "image-source.v1": {
            url: string;
            srcset: string;
            width: number | null;
            height: number | null;
        };
        /** GET /menus/{location} */
        menu: {
            data: components["schemas"]["menu-item.v1"][];
            meta: {
                location: string;
                published: boolean;
                /** @description Tiêu đề đã xuất bản của cột chân trang theo ngôn ngữ yêu cầu. */
                title?: string;
            };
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
         * Khối product_grid
         * @description Lưới sản phẩm theo bộ lọc (Core).
         */
        "product_grid.v1": {
            title: string;
            products: components["schemas"]["product-card.v1"][];
        };
        /**
         * Khối brand_grid
         * @description Lưới thương hiệu đang hiện, theo thứ tự hiển thị (Core).
         */
        "brand_grid.v1": {
            title: string;
            brands: {
                id: number;
                code: string;
                slug: string;
                name: string;
                description: string | null;
                logo_url: string | null;
                logo_srcset?: string;
            }[];
        };
        /** GET /pages/home */
        home: {
            /** @description null khi chưa cấu hình trang chủ. Mỗi phần tử khớp đúng một nhánh theo `type`: khối Core có schema `schemas/storefront/blocks/<type>.v1.json`; khối plugin theo nhánh mặc định (G15). */
            data: ({
                /** @constant */
                type: "product_grid";
                data: components["schemas"]["product_grid.v1"];
            } | {
                /** @constant */
                type: "brand_grid";
                data: components["schemas"]["brand_grid.v1"];
            } | {
                type: string;
                data: {
                    [key: string]: unknown;
                };
            })[] | null;
            meta: {
                configured: boolean;
            };
        };
        /** Danh mục */
        "category.v1": {
            id: number;
            slug: string;
            /** @description Slug theo ngôn ngữ: mã ngôn ngữ → slug (để dựng hreflang). */
            slugs?: {
                [key: string]: string;
            };
            locales?: string[];
            name: string | null;
            description?: string | null;
            /** @description Tiêu đề SEO nhập ở Admin (null = dùng tên). */
            meta_title?: string | null;
            /** @description Mô tả SEO nhập ở Admin (null = dùng đoạn đầu mô tả). */
            meta_description?: string | null;
            image_url?: string | null;
            /** @description Danh mục con, cùng hình dạng. */
            children: components["schemas"]["category.v1"][];
            /** @description Chỉ có ở `GET /categories/{slug}`: đường dẫn từ danh mục gốc đến chính danh mục này (gồm cả nó). */
            breadcrumb?: {
                id: number;
                slug: string;
                name: string | null;
            }[];
            /** @description SEO của trang (0.5.166): chỉ có ở `GET /categories/{slug}`, không có trong cây danh mục. */
            seo?: components["schemas"]["seo.v1"];
            /** @description Sanitized HTML when the description contains formatting. */
            description_html?: string;
            /** @description Dữ liệu do plugin bổ sung qua StorefrontEnricher (resource `category`, 0.5.181), vd. `vani.store-contents` → `banner`: `<plugin id>` → dữ liệu của plugin (schema: `components.schemas["extension.<resource>"]` trong `openapi.json` của plugin). Không có plugin nào bổ sung thì không có khoá này. */
            extensions?: {
                [key: string]: unknown;
            };
            responsive_image?: components["schemas"]["responsive-image.v1"];
        };
        /**
         * SEO của trang
         * @description SEO dựng sẵn cho trang sản phẩm/danh mục/thương hiệu/bộ sưu tập (0.5.166) — cùng nguồn với trang Blade (SeoPresenter). `title`/`description` đã có dự phòng (meta nhập ở Admin → tên / đoạn đầu mô tả ≤ 160 ký tự; null = dùng mô tả cửa hàng). `image` là URL tuyệt đối (null = ảnh chia sẻ mặc định của cửa hàng). `json_ld` là các khối JSON-LD (chuỗi JSON đã an toàn để in trong `<script type="application/ld+json">`). `breadcrumb` có "Trang chủ" ở đầu, mục cuối là trang hiện tại (`url` null); URL là URL storefront.
         */
        "seo.v1": {
            title: string;
            description: string | null;
            image: string | null;
            json_ld: string[];
            breadcrumb: {
                label: string;
                url: string | null;
            }[];
        };
        "responsive-image.v1": {
            desktop: components["schemas"]["image-source.v1"];
            mobile?: components["schemas"]["image-source.v1"];
        } | null;
        /** GET /categories */
        categories: {
            data: components["schemas"]["category.v1"][];
        };
        /** GET /categories/{slug} */
        category: {
            data: components["schemas"]["category.v1"];
        };
        /** Thương hiệu */
        "brand.v1": {
            id: number;
            code?: string;
            slug: string;
            name: string;
            description?: string | null;
            logo_url: string | null;
            /** @description srcset của logo (các bản thu nhỏ); null hoặc rỗng khi không có logo. */
            logo_srcset?: string | null;
            /** @description Chỉ có ở `GET /brands/{slug}`. */
            meta_title?: string | null;
            /** @description Chỉ có ở `GET /brands/{slug}`. */
            meta_description?: string | null;
            /** @description SEO của trang (0.5.166): chỉ có ở `GET /brands/{slug}`, không có trong danh sách thương hiệu. */
            seo?: components["schemas"]["seo.v1"];
            /** @description Sanitized HTML when the description contains formatting. */
            description_html?: string;
            /** @description Dữ liệu do plugin bổ sung qua StorefrontEnricher (resource `brand`, 0.5.181), vd. `vani.store-contents` → `banner`: `<plugin id>` → dữ liệu của plugin (schema: `components.schemas["extension.<resource>"]` trong `openapi.json` của plugin). Không có plugin nào bổ sung thì không có khoá này. */
            extensions?: {
                [key: string]: unknown;
            };
        };
        /** GET /brands */
        brands: {
            data: components["schemas"]["brand.v1"][];
        };
        /** GET /brands/{slug} */
        brand: {
            data: components["schemas"]["brand.v1"];
        };
        /**
         * GET /collections
         * @description Bộ sưu tập đang hiện, theo thứ tự sắp xếp ở Admin (tối đa 200). Nội dung đầy đủ: GET /collections/{slug}; sản phẩm: GET /products?collection={slug}.
         */
        collections: {
            data: {
                id: number;
                /** @description Slug theo ngôn ngữ của request. */
                slug: string;
                name: string;
                /** @description Mô tả dạng văn bản thuần (đã bỏ định dạng). */
                description: string | null;
                /** @description Ảnh bìa (bản 800px) cho thẻ. */
                image_url: string | null;
                image_srcset: string;
            }[];
        };
        /**
         * GET /collections/{slug}
         * @description Thông tin trang bộ sưu tập: tên, mô tả, SEO, ảnh bìa. Sản phẩm lấy qua GET /products?collection={slug}.
         */
        collection: {
            data: {
                id: number;
                slug: string;
                slugs: {
                    [key: string]: string;
                };
                locales: string[];
                name: string;
                description: string | null;
                meta_title: string | null;
                meta_description: string | null;
                /** @description Ảnh bìa (bản 1600px). */
                image_url: string | null;
                image_srcset: string;
                /** @description SEO của trang (0.5.166). */
                seo: components["schemas"]["seo.v1"];
                /** @description Sanitized HTML when the description contains formatting. */
                description_html?: string;
                /** @description Dữ liệu do plugin bổ sung qua StorefrontEnricher (resource `collection`, 0.5.181), vd. `vani.store-contents` → `banner`: `<plugin id>` → dữ liệu của plugin (schema: `components.schemas["extension.<resource>"]` trong `openapi.json` của plugin). Không có plugin nào bổ sung thì không có khoá này. */
                extensions?: {
                    [key: string]: unknown;
                };
                responsive_image?: components["schemas"]["responsive-image.v1"];
            };
        };
        /** meta của danh sách sản phẩm */
        "products-meta.v1": {
            total: number;
            page: number;
            per_page: number;
            /** @description null khi gọi `?ids=`. */
            facets: {
                attributes?: {
                    code: string;
                    name: string | null;
                    values: {
                        code: string;
                        label: string | null;
                        count: number;
                    }[];
                }[];
                brands?: {
                    slug: string;
                    name: string;
                    count: number;
                }[];
                /** @description Facet theo loại tuỳ chọn lọc được (ADR-045). Loại kiểu ô màu: `value` là nhóm màu, kèm `swatch`; loại khác: `value` là mã giá trị. Lọc bằng `opt[<code>]=<value>,…`. */
                options?: {
                    code: string;
                    name: string;
                    /** @enum {string} */
                    display_type: "swatch" | "button" | "dropdown";
                    values: {
                        value: string;
                        label: string;
                        count: number;
                        swatch?: string;
                    }[];
                }[];
                price?: {
                    min: number;
                    max: number;
                } | null;
            } | null;
            filters: {
                key: string;
                param: string;
                label: string;
                display: string;
                options: {
                    value: string;
                    label: string;
                    count: number;
                    swatch?: string | null;
                }[];
                /** @description Chỉ có ở bộ lọc giá (`display: range`): giá bán nhỏ nhất/lớn nhất (giá thấp nhất khách vãng lai thấy lúc này của từng sản phẩm), đơn vị nhỏ nhất của tiền tệ. */
                range?: {
                    min: number;
                    max: number;
                };
            }[];
        };
        /** GET /products */
        products: {
            data: components["schemas"]["product-card.v1"][];
            meta: components["schemas"]["products-meta.v1"];
        };
        /**
         * Chi tiết sản phẩm
         * @description Mô hình options/variants: `price` cấp sản phẩm là khoảng giá đại diện, giá chính xác ở `variants[].price`; `inventory` là trạng thái tổng hợp; số lượng khách đang chọn thuộc frontend/Cart API.
         */
        "product.v1": {
            id: number;
            slug: string;
            locales?: string[];
            product_code?: string;
            name: string | null;
            brand: {
                id: number;
                slug: string;
                name: string;
            } | null;
            image_url?: string | null;
            image_srcset?: string | null;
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
            /** @description Trục biến thể của sản phẩm (1–3, ADR-045) theo thứ tự: mã loại tuỳ chọn (vd. color, size, material), tên, kiểu hiển thị; giá trị có id ổn định, theo thứ tự của sản phẩm. */
            options: {
                code: string;
                name: string;
                /** @enum {string} */
                display_type: "swatch" | "button" | "dropdown";
                values: {
                    id: number;
                    code: string;
                    name: string | null;
                    hex?: string | null;
                    family?: string | null;
                    group?: string | null;
                    image_url?: string | null;
                    /** @description Ảnh nhãn (0.5.224): của sản phẩm cho giá trị, không có thì của giá trị; null → hiển thị theo `display_type`. */
                    label_image_url?: string | null;
                    available?: boolean;
                }[];
            }[];
            /** @description Mọi SKU của sản phẩm (cả ngừng bán), theo thứ tự màu → size. */
            variants: {
                id: number;
                sku: string;
                is_active: boolean;
                /** @description Đúng một SKU đang bán là mặc định (SKU mua được đầu tiên). */
                is_default: boolean;
                /** @description Giá trị của từng trục (`option` = `options[].code`), trỏ bằng `options[].values[].id` (không theo vị trí mảng). */
                option_values: {
                    option: string;
                    value_id: number;
                }[];
                /** @description Giá chính xác của SKU; null khi ngừng bán, chưa có giá hoặc giá bị ẩn. */
                price: {
                    amount: {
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
                } | null;
                /**
                 * @description Trạng thái theo mức, không lộ số tồn; null khi không áp dụng (SKU ngừng bán). `not_in_market` = chưa bán ở thị trường đang xem (chưa có giá ở tiền tệ đó), không nói về tồn kho: không báo hết hàng, không mời đăng ký báo có hàng.
                 * @enum {string|null}
                 */
                availability: "in_stock" | "low_stock" | "out_of_stock" | "not_in_market" | null;
                media: {
                    primary_image_id: number | null;
                    image_ids: number[];
                };
                /** @description Dữ liệu theo SKU do module/plugin công bố: `<khoá nhà cung cấp>` → dữ liệu (VariantFieldProvider::storefront). Rỗng là `{}`. */
                extensions: {
                    [key: string]: unknown;
                };
                /** @description Các món của SKU bán theo set, theo thứ tự hiển thị; rỗng với SKU thường. Khách vẫn thêm vào giỏ bằng `variants[].id` của set, giá và tồn của set nằm ở `price` và `availability`. */
                components: {
                    variant_id: number;
                    product_id: number;
                    sku: string;
                    /** @description Đường dẫn sản phẩm của món; null khi sản phẩm đang ẩn (món chỉ bán trong set) — in tên, không gắn link. */
                    slug: string | null;
                    name: string;
                    options: {
                        type: string;
                        name: string;
                        code: string;
                        value: string;
                    }[];
                    /** @description Số lượng trong một set. */
                    quantity: number;
                    image_url: string | null;
                }[];
            }[];
            /** @description Hợp ảnh/video của mọi SKU, mỗi mục một lần (`id` = id media); `variants[].media` trỏ mục của chính SKU. */
            media: {
                /** @description IDs of product images in gallery, in display order. Variants without their own gallery reference these IDs. */
                common_image_ids?: number[];
                gallery: {
                    id: number;
                    /**
                     * @description video (0.5.98): `url` là file video gốc, xem bằng <video> với `poster_url`.
                     * @enum {unknown}
                     */
                    kind?: "image" | "video";
                    url: string;
                    srcset?: string | null;
                    poster_url?: string | null;
                    thumb_url?: string | null;
                    alt?: string | null;
                }[];
            };
            inventory: {
                /**
                 * @description Trạng thái theo mức, không lộ số tồn; null khi không áp dụng (SKU ngừng bán). `not_in_market` khi mọi SKU đang bán đều chưa bán ở thị trường đang xem.
                 * @enum {string|null}
                 */
                availability_status: "in_stock" | "low_stock" | "out_of_stock" | "not_in_market" | null;
            };
            purchase: {
                min_quantity: number;
                max_quantity: number;
                is_purchasable: boolean;
            };
            description?: string | null;
            care_instructions?: string | null;
            /** @description Optional sanitized HTML for formatted product descriptions. */
            description_html?: string;
            /** @description Optional sanitized HTML for formatted care instructions. */
            care_instructions_html?: string;
            meta_title?: string | null;
            meta_description?: string | null;
            /** @description Slug theo ngôn ngữ: mã ngôn ngữ → slug (để dựng hreflang). */
            slugs: {
                [key: string]: string;
            };
            breadcrumb: {
                id?: number;
                slug: string;
                name?: string | null;
            }[];
            /** @description Thuộc tính hiển thị (spec) theo thứ tự ở Admin. */
            attributes?: {
                code: string;
                name?: string | null;
                /** @description Dữ liệu gốc theo kiểu thuộc tính: chữ hoặc nhãn lựa chọn, đúng/sai, danh sách nhãn (chọn nhiều). */
                value: string | boolean | (string | null)[] | null;
                /** @description Câu để in theo ngôn ngữ của request: danh sách nối bằng dấu phẩy, đúng/sai thành Có/Không; null khi không có giá trị. */
                value_label: string | null;
            }[];
            /** @description Video của driver đang bật, theo thứ tự biên tập. */
            videos?: {
                id: number;
                driver: string;
                reference: string;
                title: string | null;
                watch_url: string;
                embed_url: string;
                thumbnail_url: string | null;
            }[];
            /** @description Sản phẩm liên kết theo loại (phối cùng, tương tự…): thẻ sản phẩm đang hiển thị theo thứ tự biên tập; loại không còn sản phẩm nào thì không có mặt. */
            links?: {
                code: string;
                name: string | null;
                products: components["schemas"]["product-card.v1"][];
            }[];
            /** @description SEO của trang (0.5.166). */
            seo: components["schemas"]["seo.v1"];
            /** @description Dữ liệu do plugin bổ sung qua StorefrontEnricher (resource `product`): `<plugin id>` → dữ liệu của plugin (schema: `components.schemas["extension.<resource>"]` trong `openapi.json` của plugin). Không có plugin nào bổ sung thì không có khoá này. */
            extensions?: {
                [key: string]: unknown;
            };
        };
        /** GET /products/{slug} */
        product: {
            data: components["schemas"]["product.v1"];
        };
        /** GET /search/suggestions */
        suggestions: {
            data: {
                products: {
                    id?: number;
                    slug: string;
                    name?: string | null;
                    image_url?: string | null;
                    url: string;
                }[];
                categories: {
                    id?: number;
                    slug: string;
                    name?: string | null;
                    url: string;
                }[];
                brands: {
                    slug: string;
                    name?: string;
                    logo_url?: string | null;
                    url: string;
                }[];
                search_url: string;
            };
        };
        /** GET /address/provinces, …/wards */
        divisions: {
            data: {
                code: string;
                name: string;
            }[];
            meta: {
                directory: string | null;
            };
        };
        /**
         * Giỏ hàng
         * @description Plugin có thể thêm `extensions.<plugin id>`.
         */
        "cart.v1": {
            id: string;
            status: string;
            currency: string;
            item_count: number;
            subtotal: {
                amount: number;
                currency: string;
                formatted: string;
            };
            selected_subtotal: {
                amount: number;
                currency: string;
                formatted: string;
            };
            selected_count: number;
            checkout_ready: boolean;
            voucher_codes: string[];
            payable_line_ids: number[];
            lines: {
                id: number;
                variant_id: number;
                quantity: number;
                selected: boolean;
                sku?: string | null;
                product: {
                    slug: string;
                    name: string | null;
                    /** @description Tổ hợp tuỳ chọn của SKU theo thứ tự trục (ADR-045): `type` = mã loại tuỳ chọn, `name` = tên loại, `code`/`value` = mã/tên giá trị. `variant_label` = các `value` nối " / ". */
                    variant_options: {
                        type: string;
                        name: string;
                        code: string;
                        value: string;
                    }[];
                    variant_label: string;
                    image_url?: string | null;
                } | null;
                unit_price: {
                    amount: number;
                    currency: string;
                    formatted: string;
                } | null;
                compare_at?: {
                    amount: number;
                    currency: string;
                    formatted: string;
                } | null;
                price_when_added?: {
                    amount: number;
                    currency: string;
                    formatted: string;
                } | null;
                line_total: {
                    amount: number;
                    currency: string;
                    formatted: string;
                } | null;
                issues: ("unavailable" | "not_in_market" | "insufficient_stock" | "price_changed")[];
                /** @description Tuỳ chọn dòng do plugin thêm (CartLineOption): plugin id → {trường: giá trị vô hướng}; rỗng có thể là `[]`. */
                options?: {
                    [key: string]: {
                        [key: string]: string | number | boolean | null;
                    };
                } | unknown[];
                /** @description Món của set theo khai báo hiện tại (ADR-059), số lượng đã nhân số set của dòng; rỗng với SKU thường. Tiền chỉ nằm ở dòng set. */
                components?: {
                    variant_id: number;
                    sku: string;
                    name: string;
                    /** @description Phân loại của món, vd. "Trắng / M"; rỗng khi món không có tuỳ chọn. */
                    variant: string;
                    quantity: number;
                }[];
            }[];
            /** @description Tóm tắt giảm giá của trang giỏ (0.5.166): chỉ có ở `GET /carts/{id}` và `GET /me/cart`, không có ở lệnh sửa giỏ. Cùng nguồn với trang giỏ Blade. `code` là mã đang gắn (null = chỉ giảm tự động); `total` là tạm tính sau giảm, chưa gồm phí giao. Giỏ trống hoặc không có giảm → null. Mã không còn dùng được bị bỏ khỏi giỏ khi xem. */
            discount_summary?: {
                code: string | null;
                discount: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                total: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
            } | null;
            /** @description Gợi ý khuyến mãi tự động suýt đạt (0.5.193): khuyến mãi không cần mã, chưa áp dụng vì thiếu một khoản tiền (vd. đơn tối thiểu). `target` = `merchandise` (giảm tiền hàng) hoặc `shipping` (giảm phí giao — nguồn thanh tiến độ freeship); `shortfall` là khoản còn thiếu, `message` là câu cho khách. Rỗng khi giỏ trống hoặc không có khuyến mãi nào suýt đạt. Chỉ có ở `GET /carts/{id}` và `GET /me/cart`. */
            promotion_hints?: {
                name: string;
                /** @enum {string} */
                target: "merchandise" | "shipping";
                shortfall: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                message: string;
            }[];
            /** @description Phần phí giao đã được khuyến mãi giảm (0.5.193); > 0 = đã đạt ưu đãi phí giao (thanh tiến độ freeship hiện "đã đạt"). Chỉ có ở `GET /carts/{id}` và `GET /me/cart`. */
            shipping_discount?: {
                amount: number;
                currency: string;
                formatted: string;
            };
            /** @description Khuyến mãi tự động đủ điều kiện nhưng không áp thêm vì sản phẩm đã được giảm tối đa theo mức giảm tối đa của cửa hàng (0.5.199, decision trace). `reason` hiện chỉ có `discount_cap`; `message` là câu cho khách. Trường tuỳ chọn. */
            skipped_promotions?: {
                name: string;
                /** @enum {string} */
                reason: "discount_cap";
                message: string;
            }[];
            /** @description Dữ liệu do plugin bổ sung qua StorefrontEnricher (resource `cart`): `<plugin id>` → dữ liệu của plugin (schema: `components.schemas["extension.<resource>"]` trong `openapi.json` của plugin). Không có plugin nào bổ sung thì không có khoá này. */
            extensions?: {
                [key: string]: unknown;
            };
        };
        /** POST /carts */
        "cart-created": {
            data: components["schemas"]["cart.v1"];
            meta: {
                /** @description Token giỏ — chỉ trả một lần; gửi qua header `X-Vani-Cart-Token`. */
                token: string;
            };
        };
        /** Giỏ hàng */
        cart: {
            data: components["schemas"]["cart.v1"];
        };
        /** PUT /carts/{id}/vouchers */
        "cart-vouchers": {
            data: components["schemas"]["cart.v1"];
            meta: {
                rejected_vouchers: {
                    code: string;
                    reason: string;
                    /** @description Câu cho khách (gợi ý của rule nếu có, 0.5.109) */
                    message?: string;
                }[];
            };
        };
        /** Báo giá checkout */
        "quote.v1": {
            currency: string;
            cart_ready: boolean;
            lines: {
                /** @description Id dòng giỏ — khớp `fees[].cart_line_id` (0.5.185). */
                cart_line_id?: number;
                variant_id: number;
                sku?: string;
                name?: string;
                /** @description Phân loại của SKU, các giá trị tuỳ chọn nối " / " (vd. "Be / XL"); rỗng khi không có (0.5.173). */
                variant_label?: string;
                /** @description Ảnh của SKU như dòng giỏ (0.5.173). */
                image_url?: string | null;
                quantity: number;
                unit_price?: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                subtotal?: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                discount?: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                total: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                /** @description Tuỳ chọn dòng do plugin thêm (CartLineOption): plugin id → {trường: giá trị vô hướng}; rỗng có thể là `[]`. */
                options?: {
                    [key: string]: {
                        [key: string]: string | number | boolean | null;
                    };
                } | unknown[];
                /** @description Món của set theo khai báo hiện tại (ADR-059), số lượng đã nhân số set của dòng; rỗng với SKU thường. Tiền chỉ nằm ở dòng set. */
                components?: {
                    variant_id: number;
                    sku: string;
                    name: string;
                    /** @description Phân loại của món, vd. "Trắng / M"; rỗng khi món không có tuỳ chọn. */
                    variant: string;
                    quantity: number;
                }[];
            }[];
            adjustments: {
                type: string;
                code?: string | null;
                label: string;
                amount: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                /** @description Số khuyến mãi đề xuất trước khi bị giới hạn theo mức giảm tối đa của cửa hàng (0.5.199); null = không bị giới hạn. */
                requested_amount?: {
                    amount: number;
                    currency: string;
                    formatted: string;
                } | null;
                /** @description Câu giải thích cho khách (0.5.199): khuyến mãi bị giới hạn theo mức giảm tối đa, mã thay thế khuyến mãi khác; null = không có gì cần giải thích. */
                note?: string | null;
            }[];
            rejected_vouchers: {
                code: string;
                reason: string;
                /** @description Câu cho khách (gợi ý của rule nếu có, 0.5.109) */
                message?: string;
            }[];
            /** @description Gợi ý khuyến mãi tự động suýt đạt (0.5.193): khuyến mãi không cần mã, chưa áp dụng vì thiếu một khoản tiền (vd. đơn tối thiểu). `target` = `merchandise` (giảm tiền hàng) hoặc `shipping` (giảm phí giao — nguồn thanh tiến độ freeship); `shortfall` là khoản còn thiếu, `message` là câu cho khách. Rỗng khi giỏ trống hoặc không có khuyến mãi nào suýt đạt. */
            promotion_hints: {
                name: string;
                /** @enum {string} */
                target: "merchandise" | "shipping";
                shortfall: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                message: string;
            }[];
            /** @description Phần phí giao đã được khuyến mãi giảm (0.5.193); > 0 = đã đạt ưu đãi phí giao (thanh tiến độ freeship hiện "đã đạt"). */
            shipping_discount: {
                amount: number;
                currency: string;
                formatted: string;
            };
            /** @description Khuyến mãi tự động đủ điều kiện nhưng không áp thêm vì sản phẩm đã được giảm tối đa theo mức giảm tối đa của cửa hàng (0.5.199, decision trace). `reason` hiện chỉ có `discount_cap`; `message` là câu cho khách. Trường tuỳ chọn. */
            skipped_promotions?: {
                name: string;
                /** @enum {string} */
                reason: "discount_cap";
                message: string;
            }[];
            shipping: {
                code: string;
                label: string;
                fee: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
            } | null;
            shipping_options: {
                code: string;
                label: string;
                fee: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
            }[];
            payment_methods: {
                code: string;
                label: string;
            }[];
            subtotal: {
                amount: number;
                currency: string;
                formatted: string;
            };
            discount: {
                amount: number;
                currency: string;
                formatted: string;
            };
            shipping_fee: {
                amount: number;
                currency: string;
                formatted: string;
            };
            /** @description Phí dịch vụ (khắc tên, gói quà… — FeeProvider, 0.5.185), đã gồm thuế, cộng vào total. Khuyến mãi không giảm vào phí. */
            fees: {
                code: string;
                label: string;
                /** @description Dòng mà phí gắn vào; null = phí cả đơn. */
                cart_line_id: number | null;
                amount: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                /** @description Plugin cung cấp phí. */
                source?: string | null;
            }[];
            /** @description Tổng phí dịch vụ (0.5.185). */
            fees_total: {
                amount: number;
                currency: string;
                formatted: string;
            };
            tax_included: {
                amount: number;
                currency: string;
                formatted: string;
            };
            /** @description true: đơn giao ra nước ngoài, total chưa gồm thuế nhập khẩu và phí hải quan ở nước nhận; người nhận trả (ADR-061 §8). Phải hiện cho khách trước khi đặt hàng. */
            import_duties_excluded: boolean;
            total: {
                amount: number;
                currency: string;
                formatted: string;
            };
            /** @description Trường plugin cần khách nhập (0.5.159, G25): gửi giá trị trong `extra[<plugin>][<key>]` khi đặt hàng; Core kiểm theo khai báo (`checkout.invalid`, `field` = `extra.<plugin>.<key>`). Nhãn theo ngôn ngữ của request. Từ 0.5.203 danh sách tính theo khách đang đăng nhập và giỏ hiện tại: trường có thể vắng (khách vãng lai), `help`/`min`/`max` có thể đổi theo lần quote — dựng lại ô nhập theo mỗi quote. */
            extra_fields: {
                plugin: string;
                key: string;
                label: string;
                /** @enum {string} */
                type: "string" | "text" | "int" | "bool" | "select" | "date";
                required: boolean;
                /** @description Độ dài tối đa (string/text); giá trị lớn nhất (int, 0.5.203). */
                max: number | null;
                /** @description Lựa chọn (select). */
                options: {
                    value: string;
                    label: string;
                }[] | null;
                help: string | null;
                /** @description Giá trị nhỏ nhất (int, 0.5.203). */
                min?: number | null;
            }[];
            /** @description Dữ liệu do plugin bổ sung qua StorefrontEnricher (resource `quote`): `<plugin id>` → dữ liệu của plugin (schema: `components.schemas["extension.<resource>"]` trong `openapi.json` của plugin). Không có plugin nào bổ sung thì không có khoá này. */
            extensions?: {
                [key: string]: unknown;
            };
        };
        /** POST /checkout/{cart}/quote */
        quote: {
            data: components["schemas"]["quote.v1"];
        };
        /** Khoản thanh toán */
        "payment.v1": {
            id: string;
            method: string;
            status: string;
            amount: {
                amount: number;
                currency: string;
                formatted: string;
            };
            /**
             * Format: date-time
             * @description ISO-8601 theo múi giờ cửa hàng; null khi chưa có.
             */
            expires_at?: string | null;
            /** @description null khi khách không cần làm gì (vd. COD). */
            action: {
                type: string;
                url?: string | null;
                qr?: string | null;
                /** @description Thông tin khách cần làm theo (chuyển khoản thủ công): khoá → giá trị hiển thị; null khi không có. */
                instructions?: {
                    [key: string]: string;
                } | null;
                /** @description Nhãn hiển thị của từng khoá trong `instructions`, theo ngôn ngữ của request (0.5.158). Khoá ngoài bộ chuẩn (`bank`, `bank_code`, `account_number`, `account_name`, `amount`, `transfer_content`) có nhãn là chính khoá; null khi `instructions` null. */
                instruction_labels: {
                    [key: string]: string;
                } | null;
            } | null;
            /** @description Lỗi khi khởi tạo với cổng (đơn vẫn được tạo); null khi không lỗi. */
            error?: string | null;
            retryable: boolean;
            order: {
                id: string;
                number: string;
            };
        };
        /** Đơn vừa đặt */
        "order-placed.v1": {
            id: string;
            number: string;
            order_status: string;
            payment_status: string;
            total: {
                amount: number;
                currency: string;
                formatted: string;
            };
            item_count: number;
            /** @description Token xem/huỷ đơn không cần tài khoản (header `X-Vani-Order-Token`). Chỉ trả ở phản hồi đặt hàng. */
            access_token: string;
            /** @description Khoản thanh toán vừa khởi tạo; null khi đơn không cần thanh toán. Cùng schema `payment.v1` (0.5.157). */
            payment?: components["schemas"]["payment.v1"] | null;
        };
        /** POST /checkout/{cart}/orders */
        "order-placed": {
            data: components["schemas"]["order-placed.v1"];
        };
        /** Đơn hàng (xem đơn, theo dõi, đổi trả) */
        "order.v1": {
            id: string;
            number: string;
            status: {
                code: string;
                label: string;
            };
            order_status: string;
            payment_status: string;
            fulfillment_status: string;
            payment_method: string;
            /**
             * Format: date-time
             * @description ISO-8601 theo múi giờ cửa hàng (vd. "2026-11-12T11:29:00+07:00"); client tự định dạng hiển thị.
             */
            placed_at: string;
            can_cancel: boolean;
            /** @description Lý do huỷ cho khách chọn (0.5.166): có khi `can_cancel`, rỗng khi không huỷ được. Gửi `code` làm `reason_code` của `POST /orders/{order}/cancel`. Cùng danh sách trang đơn Blade. */
            cancellation_reasons: {
                code: string;
                label: string;
            }[];
            customer: {
                full_name: string;
                phone: string;
                email: string | null;
            };
            /** @description Nước không dùng tỉnh/phường: tỉnh/phường là chuỗi rỗng, có `city`, `region`, `postal_code`. */
            shipping_address: {
                province_name: string;
                ward_name: string;
                street_line: string;
                province_code?: string;
                ward_code?: string;
                country_code: string;
                city?: string;
                region?: string;
                postal_code?: string;
            };
            shipping_method: {
                label: string;
                fee?: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
            } | null;
            lines: {
                id: number;
                variant_id?: number;
                sku: string;
                name: string;
                /** @description Tổ hợp tuỳ chọn của SKU theo thứ tự trục (ADR-045): `type` = mã loại tuỳ chọn, `name` = tên loại, `code`/`value` = mã/tên giá trị. `variant_label` = các `value` nối " / ". */
                variant_options: {
                    type: string;
                    name: string;
                    code: string;
                    value: string;
                }[];
                variant_label: string;
                quantity: number;
                unit_price?: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                discount?: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                total: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                image_url?: string | null;
                /** @description Giá so sánh (giá niêm yết trước giảm) của dòng lúc đặt; null khi không có. */
                compare_at?: {
                    amount: number;
                    currency: string;
                    formatted: string;
                } | null;
                /** @description Tuỳ chọn dòng do plugin thêm (CartLineOption): plugin id → {trường: giá trị vô hướng}; rỗng có thể là `[]`. */
                options?: {
                    [key: string]: {
                        [key: string]: string | number | boolean | null;
                    };
                } | unknown[];
                /** @description Món của set chụp lúc đặt (ADR-059), số lượng đã nhân số set của dòng; rỗng với SKU thường. Tiền chỉ nằm ở dòng set. */
                components?: {
                    variant_id: number;
                    sku: string;
                    name: string;
                    /** @description Phân loại của món, vd. "Trắng / M"; rỗng khi món không có tuỳ chọn. */
                    variant: string;
                    quantity: number;
                }[];
            }[];
            adjustments: {
                type: string;
                code?: string | null;
                label: string;
                amount: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
            }[];
            subtotal: {
                amount: number;
                currency: string;
                formatted: string;
            };
            discount: {
                amount: number;
                currency: string;
                formatted: string;
            };
            shipping_fee: {
                amount: number;
                currency: string;
                formatted: string;
            };
            /** @description Phí dịch vụ (khắc tên, gói quà… — FeeProvider, 0.5.185), đã gồm thuế, cộng vào total. Khuyến mãi không giảm vào phí. */
            fees: {
                code: string;
                label: string;
                /** @description Dòng mà phí gắn vào; null = phí cả đơn. */
                order_line_id: number | null;
                amount: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
            }[];
            /** @description Tổng phí dịch vụ (0.5.185). */
            fees_total: {
                amount: number;
                currency: string;
                formatted: string;
            };
            tax_included: {
                amount: number;
                currency: string;
                formatted: string;
            };
            /** @description true: đơn giao ra nước ngoài, total chưa gồm thuế nhập khẩu và phí hải quan ở nước nhận; người nhận trả (ADR-061 §8). Phải hiện cho khách trước khi đặt hàng. */
            import_duties_excluded: boolean;
            total: {
                amount: number;
                currency: string;
                formatted: string;
            };
            pricing: {
                list_amount: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                markdown: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                promotion_discount: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                voucher_discount: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                other_discount: {
                    amount: number;
                    currency: string;
                    formatted: string;
                };
                vouchers: string[];
            };
            timeline: {
                type: string;
                to?: string | null;
                /**
                 * Format: date-time
                 * @description ISO-8601 theo múi giờ cửa hàng (vd. "2026-11-12T11:29:00+07:00"); client tự định dạng hiển thị.
                 */
                at: string;
            }[];
            shipments: {
                carrier: string;
                service?: string | null;
                tracking_number?: string | null;
                status: string;
                /** @description Mốc vận chuyển, cũ trước. */
                events?: {
                    status: string;
                    description: string | null;
                    /** Format: date-time */
                    at: string;
                }[];
            }[];
            returns: {
                id: string;
                number: string;
                status: string;
                /** @description Nhãn trạng thái theo ngôn ngữ của request (0.5.165, G37). */
                status_label: string;
                reason_code?: string | null;
                /** @description Nhãn lý do theo ngôn ngữ của request (`reason_code` ∈ `vanishop.returns.reasons`). */
                reason?: string | null;
                resolution: string;
                return_tracking_number?: string | null;
                /** @description Ảnh đính kèm, link có chữ ký hết hạn sau 30 phút. */
                attachments?: {
                    id: number;
                    url: string;
                }[];
                /** @description Còn gửi thêm ảnh được (chờ duyệt/đã duyệt, chưa đủ 5 ảnh) — POST /orders/{order}/returns/{return}/photos. */
                can_add_photos?: boolean;
                refund?: {
                    amount: number;
                    currency: string;
                    formatted: string;
                } | null;
                /**
                 * Format: date-time
                 * @description ISO-8601 theo múi giờ cửa hàng (vd. "2026-11-12T11:29:00+07:00"); client tự định dạng hiển thị.
                 */
                created_at?: string;
                lines: {
                    order_line_id: number;
                    name: string;
                    quantity: number;
                }[];
            }[];
            returnable: {
                /** @description order_line_id → số lượng còn đổi/trả được; rỗng là `{}`. */
                lines: {
                    [key: string]: number;
                };
                /**
                 * Format: date-time
                 * @description ISO-8601 theo múi giờ cửa hàng; null khi chưa có.
                 */
                deadline: string | null;
            };
            receipt: {
                /**
                 * Format: date-time
                 * @description ISO-8601 theo múi giờ cửa hàng; null khi chưa có.
                 */
                confirmed_at: string | null;
                returns_waived: boolean;
                can_confirm: boolean;
            };
            /** @description Dữ liệu do plugin bổ sung qua StorefrontEnricher (resource `order`): `<plugin id>` → dữ liệu của plugin (schema: `components.schemas["extension.<resource>"]` trong `openapi.json` của plugin). Không có plugin nào bổ sung thì không có khoá này. */
            extensions?: {
                [key: string]: unknown;
            };
            /** @description Khoản thanh toán mới nhất của đơn (cùng dữ liệu trang đơn Blade); null khi chưa có. Có ở phản hồi một đơn (`GET /orders/{order}`, `/me/orders/{id}` và các thao tác trên đơn), không có ở danh sách `/me/orders` (0.5.157, G21). */
            payment?: components["schemas"]["payment.v1"] | null;
        };
        /** Đơn hàng */
        order: {
            data: components["schemas"]["order.v1"];
        };
        /** Khoản thanh toán */
        payment: {
            data: components["schemas"]["payment.v1"];
        };
        /** GET /orders/{order}/returns/form */
        "return-form": {
            /** @description Dữ liệu form đổi/trả (cùng trang đơn Blade); null khi không còn dòng nào đổi/trả được. */
            data: {
                /** @description Dòng còn đổi/trả được. */
                lines: {
                    /** @description order_line_id — gửi ở `lines[].order_line_id` của POST /orders/{order}/returns. */
                    id: number;
                    name: string;
                    /** @description Nhãn biến thể đã mua (vd. "Đỏ / M"). */
                    variant: string;
                    image_url: string | null;
                    /** @description Số lượng còn đổi/trả được. */
                    returnable: number;
                    /** @description Biến thể đang bán cùng mẫu để đổi size/màu (`exchange_variant_id`); rỗng = không đổi được, chỉ trả. */
                    exchange_options: {
                        variant_id: number;
                        label: string;
                        /** @description Còn hàng. */
                        available: boolean;
                    }[];
                }[];
                /** @description Lý do đổi/trả đang bật (Admin → Đổi trả → Lý do đổi trả), theo thứ tự, nhãn theo ngôn ngữ request. */
                reasons: {
                    code: string;
                    label: string;
                }[];
                /** @description Hạn đổi/trả ISO-8601 theo múi giờ cửa hàng; null khi chưa có. */
                deadline: string | null;
            } | null;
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
        /** POST /auth/register */
        "registration-pending": {
            data: {
                /**
                 * @description verify_email: đã gửi link (POST /auth/register/verify); verify_otp: đã gửi mã tới SĐT (POST /auth/register/verify-otp)
                 * @enum {string}
                 */
                status: "verify_email" | "verify_otp";
                /**
                 * @description Lý do phải xác minh (0.5.197): `existing_customer` — email/SĐT đã thuộc hồ sơ khách từng đặt hàng không đăng nhập, xác minh để nhận lịch sử đơn (kể cả khi cửa hàng chọn không xác minh); `setting` — cài đặt cửa hàng yêu cầu.
                 * @enum {string}
                 */
                reason: "setting" | "existing_customer";
                /** Format: email */
                email: string;
                /** @description SĐT đã chuẩn hoá E.164 */
                phone: string;
                expires_in: number | null;
                /** @description Kênh gửi mã OTP (sms, zns…); null khi gửi link email */
                channel: string | null;
            };
        };
        /** POST /auth/unsubscribe */
        unsubscribed: {
            data: {
                /** @description Kênh đã huỷ nhận tin marketing (vd. `email`). */
                channel: string;
            };
        };
        /** POST /auth/email/verify */
        "email-verified": {
            data: {
                /** Format: email */
                email: string;
                email_verified: boolean;
            };
        };
        /** POST /auth/password/forgot */
        "email-accepted": {
            data: {
                /** Format: email */
                email: string;
            };
        };
        /** GET /auth/social */
        "social-providers": {
            /** @description Nhà cung cấp đăng nhập đang bật (AuthProvider của plugin), `[]` khi không có (0.5.162, G32). */
            data: {
                /** @description Mã nhà cung cấp — tham số `{provider}` của `/auth/social/{provider}/start|complete`. */
                code: string;
                /** @description Tên hiển thị trên nút đăng nhập. */
                label: string;
            }[];
        };
        /** POST /auth/social/{provider}/start */
        "social-start": {
            data: {
                /**
                 * Format: uri
                 * @description Chuyển khách tới URL này của nhà cung cấp; nhà cung cấp quay về `redirect_uri` kèm tham số (vd. `code`, `state`).
                 */
                url: string;
                /** @description Client giữ lại, gửi kèm `POST /auth/social/{provider}/complete`. Hết hạn sau 10 phút, dùng một lần. */
                state: string;
            };
        };
        /** Khách hàng */
        customer: {
            data: components["schemas"]["customer.v1"];
        };
        /** Địa chỉ trong sổ địa chỉ */
        "address.v1": {
            id: number;
            label: string | null;
            full_name: string;
            phone: string;
            province_code: string;
            province_name: string;
            ward_code: string;
            ward_name: string;
            street_line: string;
            is_default: boolean;
            /** @description ISO 3166-1. Nước không dùng tỉnh/phường: bốn trường tỉnh/phường là chuỗi rỗng, dùng `city`, `region`, `postal_code`. */
            country_code: string;
            city: string | null;
            region: string | null;
            postal_code: string | null;
            /** @description Địa chỉ một dòng để hiển thị. */
            formatted: string;
        };
        /** GET /me/addresses */
        addresses: {
            data: components["schemas"]["address.v1"][];
        };
        /** Địa chỉ */
        address: {
            data: components["schemas"]["address.v1"];
        };
        /** Đồng ý nhận tin */
        consents: {
            data: {
                channel: string;
                purpose: string;
                granted: boolean;
                /**
                 * Format: date-time
                 * @description ISO-8601 theo múi giờ cửa hàng; null khi chưa có.
                 */
                granted_at?: string | null;
                /**
                 * Format: date-time
                 * @description ISO-8601 theo múi giờ cửa hàng; null khi chưa có.
                 */
                revoked_at?: string | null;
                source?: string | null;
            }[];
        };
        /** GET /me/orders */
        "orders-page": {
            data: components["schemas"]["order.v1"][];
            meta: {
                page: number;
                per_page: number;
                total: number;
            };
        };
        /** GET /me/prices */
        "member-prices": {
            data: {
                /** @description Tên nhóm khách (nhóm giá) của khách; null khi không thuộc nhóm nào. */
                group: string | null;
                /** @description Khoá = id biến thể (chuỗi số) trong `variant_ids[]`. Chỉ có biến thể mà giá theo nhóm khách THẤP HƠN giá chung; xử lý tối đa 100 id đầu (không trùng). `{}` khi không có (0.5.162, G33). */
                prices: {
                    [key: string]: {
                        amount: number;
                        currency: string;
                        formatted: string;
                    };
                };
                /** @description Khoá = id sản phẩm (chuỗi số) trong `product_ids[]`. Chỉ có khi cửa hàng ẩn giá với khách chưa đăng nhập (`store.prices.visibility = members`): khoảng giá chung cho trang dựng sẵn bản ẩn giá. Sản phẩm không hiển thị hoặc chưa có giá bị bỏ. `{}` khi không có (0.5.162, G33). */
                products: {
                    [key: string]: {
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
                    };
                };
            };
        };
        /** GET /me/export */
        export: {
            data: {
                /**
                 * Format: date-time
                 * @description ISO-8601 theo múi giờ cửa hàng; null khi chưa có.
                 */
                exported_at: string | null;
                profile: {
                    /** @description public_id của khách. */
                    id: string;
                    phone: string | null;
                    email: string | null;
                    full_name: string | null;
                    birth_date: string | null;
                    gender: string | null;
                    registered: boolean;
                    has_password: boolean;
                    preferred_locale: string | null;
                    email_verified: boolean;
                    /** Format: date-time */
                    registered_at: string | null;
                    /** Format: date-time */
                    created_at: string | null;
                };
                /** @description Sổ địa chỉ, như `GET /me/addresses`. */
                addresses: components["schemas"]["address.v1"][];
                /** @description Đơn của khách (tối đa 1000, mới nhất trước); số tiền là số nguyên theo `currency`. */
                orders: {
                    number: string;
                    /** Format: date-time */
                    placed_at: string;
                    /** @description Trạng thái hiển thị cho khách. */
                    status: string;
                    total: number;
                    currency: string;
                    shipping_address: {
                        [key: string]: string;
                    };
                    lines: {
                        id: number;
                        variant_id: number | null;
                        sku: string;
                        name: string;
                        brand_name?: string | null;
                        variant_options?: {
                            code?: string;
                            name?: string;
                            type?: string;
                            value?: string;
                        }[];
                        variant_label?: string;
                        /** @description Món của set (ADR-059), số lượng đã nhân số set; rỗng với SKU thường */
                        components?: {
                            variant_id: number;
                            sku: string;
                            name: string;
                            variant: string;
                            quantity: number;
                        }[];
                        image_url?: string | null;
                        quantity: number;
                        cancelled_quantity?: number;
                        unit_amount?: number;
                        compare_at_amount?: number | null;
                        discount_amount?: number;
                        total_amount: number;
                        tax_rate_bp?: number | null;
                        tax_amount?: number;
                        /** @description Tuỳ chọn dòng do plugin thêm (CartLineOption): plugin id → {trường: giá trị vô hướng}; rỗng có thể là `[]`. */
                        options?: {
                            [key: string]: {
                                [key: string]: string | number | boolean | null;
                            };
                        } | unknown[];
                    }[];
                }[];
                /** @description Đồng ý nhận tin hiện tại theo kênh và mục đích. */
                consents?: {
                    channel: string;
                    purpose: string;
                    granted: boolean;
                    /** Format: date-time */
                    granted_at?: string | null;
                    /** Format: date-time */
                    revoked_at?: string | null;
                    source?: string;
                }[];
                /** @description Tài khoản mạng xã hội đã liên kết. */
                linked_accounts?: {
                    provider: string;
                    /** Format: date-time */
                    linked_at?: string | null;
                }[];
                /** @description Lịch sử cấp/thu hồi đồng ý. */
                consent_history?: {
                    channel: string;
                    purpose: string;
                    action: string;
                    source?: string | null;
                    /** Format: date-time */
                    created_at?: string | null;
                }[];
            };
        };
        /** GET /me/delete */
        deletion: {
            data: {
                deletable: boolean;
                /** @description Lý do chưa xoá được (0.5.160, G27): đơn/đổi trả còn mở… */
                blockers: {
                    /** @description Loại (vd. `order`, `return`). */
                    type: string;
                    /** @description Mã tham chiếu (vd. số đơn). */
                    reference: string;
                    /** @description Mô tả hiển thị theo ngôn ngữ của request. */
                    label: string;
                }[];
            };
        };
        /** POST /me/delete/code */
        "deletion-code": {
            data: {
                channel: string;
                expires_in: number;
            };
        };
    };
    responses: {
        /** @description Thiếu/sai header bắt buộc (vd. Idempotency-Key). */
        BadRequest: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["error.v1"];
            };
        };
        /** @description `customer.unauthenticated` — thiếu/sai token khách. */
        Unauthenticated: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["error.v1"];
            };
        };
        /** @description `storefront.sign_in_to_view_prices` — cửa hàng chỉ hiện giá cho thành viên. */
        Forbidden: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["error.v1"];
            };
        };
        /** @description Không tìm thấy (mã `<module>.not_found` hoặc `http.404`). */
        NotFound: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["error.v1"];
            };
        };
        /** @description Xung đột trạng thái (vd. `checkout.totals_changed`, `cart.insufficient_stock`). */
        Conflict: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["error.v1"];
            };
        };
        /** @description `validation.failed` — `details[{field, messages}]`, hoặc lỗi nghiệp vụ 422. */
        ValidationFailed: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["error.v1"];
            };
        };
        /** @description `http.429` — vượt giới hạn tần suất. */
        RateLimited: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["error.v1"];
            };
        };
    };
    parameters: {
        /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
        Locale: string;
        /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
        Source: string;
        /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
        Market: string;
        /** @description Khoá idempotency (ADR-014), 8–128 ký tự `[A-Za-z0-9_-]`. Gửi lại cùng khoá + cùng thân → response đã lưu + `Idempotent-Replayed: true`; cùng khoá khác thân → 409 `idempotency.conflict`. */
        IdempotencyKey: string;
        Page: number;
    };
    requestBodies: {
        CustomerOrderCancellation: {
            content: {
                "application/json": {
                    /** @enum {unknown} */
                    reason_code?: "changed_mind" | "ordered_by_mistake" | "delivery_timing" | "other" | null;
                    reason?: string | null;
                } | {
                    reason_code: string;
                } | {
                    reason: string;
                };
            };
        };
        CheckoutQuote: {
            content: {
                "application/json": components["schemas"]["CheckoutInput"];
            };
        };
        CheckoutOrder: {
            content: {
                "application/json": components["schemas"]["CheckoutInput"] & Record<string, unknown>;
            };
        };
        Address: {
            content: {
                "application/json": {
                    label?: string | null;
                    full_name?: string;
                    phone?: string;
                    province_code?: string | null;
                    province_name?: string | null;
                    ward_code?: string | null;
                    ward_name?: string | null;
                    country_code?: string | null;
                    city?: string | null;
                    region?: string | null;
                    postal_code?: string | null;
                    street_line?: string;
                    is_default?: boolean;
                };
            };
        };
    };
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    storefrontRobots: {
        parameters: {
            query?: never;
            header?: {
                /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                "X-Vani-Locale"?: components["parameters"]["Locale"];
                /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                "X-Vani-Source"?: components["parameters"]["Source"];
                /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                "X-Vani-Market"?: components["parameters"]["Market"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Quy tắc crawler và URL sitemap trên origin công khai của storefront. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/plain": string;
                };
            };
            429: components["responses"]["RateLimited"];
        };
    };
    storefrontSitemap: {
        parameters: {
            query?: {
                /** @description Số phần trong sitemap index. Bỏ trống để lấy sitemap chính. */
                page?: number;
                /** @description Gửi 1 để công bố ngôn ngữ mặc định, bỏ trống để lấy mọi ngôn ngữ. */
                default_locale_only?: 0 | 1;
            };
            header?: {
                /** @description Ngôn ngữ nội dung (`vi`/`en`, theo `store.locale.supported`). Bỏ trống hoặc không hỗ trợ → ngôn ngữ mặc định của cửa hàng; không theo Accept-Language. */
                "X-Vani-Locale"?: components["parameters"]["Locale"];
                /** @description Kênh của request (`web`/`app`/`zalo`, theo `vanishop.storefront.sources`), ghi vào nguồn đơn. Ngoài danh sách → kênh đầu tiên. */
                "X-Vani-Source"?: components["parameters"]["Source"];
                /** @description Mã thị trường khách chọn ở "Giao đến" (`store.market.options[].market`), quyết định tiền tệ của giá, tìm kiếm và giỏ mới. Bỏ trống hoặc mã không bật → cookie `vani_ship_to` (cùng nguồn), rồi thị trường mặc định của ngôn ngữ. Giỏ đã tạo giữ tiền tệ của nó. */
                "X-Vani-Market"?: components["parameters"]["Market"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Tài liệu XML dùng chung với Blade. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/xml": string;
                };
            };
            404: components["responses"]["NotFound"];
            422: components["responses"]["ValidationFailed"];
            429: components["responses"]["RateLimited"];
        };
    };
}

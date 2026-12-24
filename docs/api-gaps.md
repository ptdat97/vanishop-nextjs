# Storefront API — sổ gap (vanishop-nextjs → vanishop)

Quy trình: [PLAN.md §6](PLAN.md#6-quy-trình-phản-hồi-gap-cho-vanishop). Mức độ: **blocker** / **major** / **minor** / **doc-drift**. Trạng thái: **Open** → **Proposed** (đã gửi đề xuất Core) → **Approved** → **Closed (Core x.y.z)** / **Won't fix**.

## Mẫu

```md
### G# — <tiêu đề ngắn>

- Mức / Trạng thái / Giai đoạn: major / Open / N2
- Endpoint / tính năng:
- Kịch bản:
- Mong đợi:
- Thực tế:
- Bằng chứng: (test, response, file:dòng trong vanishop)
- Đề xuất sửa Core:
- Workaround tạm ở Next (nếu có, đánh dấu `// GAP-G#`):
```

## Danh sách

### G1 — Return URL cổng thanh toán cố định về Laravel

- Mức / Trạng thái / Giai đoạn: blocker / **Closed (Core 0.5.164, vanishop `6add8c86`) — Owner chọn "Return qua API rồi về Next"** / N2
- Endpoint / tính năng: `POST /checkout/{cart}/orders` → `payment.action.type = redirect`
- Thực tế: `PaymentData::$returnUrl` = `route('…payments return', gateway)` (`modules/Payment/Application/PaymentRecords.php:105`), khách trở về trang Blade.
- Đề xuất: nhận `return_url` trong body đặt hàng hoặc thanh toán lại, kiểm theo allowlist origin trong cấu hình; hoặc thêm cấu hình URL storefront ngoài.
- Bổ sung (2026-12-05, Owner: bật headless thì tắt Blade): route trả về `storefront.payment.return` là route web của storefront Blade → khi tắt Blade, cổng chuyển hướng không có nơi quay về. Return URL phải về trang đơn của Next (`<storefront>/don-hang/{id}`), Core vẫn chỉ ghi nhận thanh toán qua callback/IPN. Xem G35, G36.
- Đã sửa: có `VANI_STOREFRONT_URL` thì `PaymentData::$returnUrl` = `GET /api/storefront/v1/payments/{gateway}/return` (host VaniShop): Core đọc tham số qua `HandlesReturn` rồi 302 về `<storefront>/don-hang/{order}?thanh-toan=paid|pending|failed` (không xác định → `/?thanh-toan=unknown`). Không cần token trên URL: khách quay về cùng trình duyệt, token xem đơn đã nằm trong cookie httpOnly. Next: đặt hàng với cổng `redirect` → sang thẳng cổng; trang đơn có nút "Đến cổng thanh toán" và thông báo theo `thanh-toan` (`app/don-hang/[id]/page.tsx`, `components/checkout/payment-action.tsx`). Bằng chứng: `StorefrontApiContractTest`, `PaymentFlowTest` (G1).

### G2 — Hook-slot Blade chưa chắc có dữ liệu tương đương trên API

- Mức / Trạng thái / Giai đoạn: major / **Closed — đã xác minh ở N1 (2026-12-04, Core 0.5.155); phần thiếu tách thành G19, G20, cả hai đã đóng** / N1
- Kết quả rà slot PDP/PLP mà plugin đang dùng:

  | Plugin                             | Slot Blade                                             | Dữ liệu cho headless                                                             |
  | ---------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------- |
  | `vani.cms`                         | `pdp.after_title` (điểm nổi bật), vị trí nội dung thêm | Có: `extensions["vani.cms"]` (`highlights`, `promo_box`…)                        |
  | `vani.cms`                         | `plp.before_listing` (banner danh mục)                 | **Không** → G20                                                                  |
  | `vani.scarcity-signals`            | `pdp.badges`, `pdp.after_price`, `plp.card_badges`     | Có: enricher `product` và `product_card`                                         |
  | `vani.size-chart`, `vani.preorder` | `pdp.add_to_cart_fields`                               | Có: enricher `product`                                                           |
  | `vani.pricing-campaign`            | `pdp.badges`, `pdp.after_price`, `plp.card_badges`     | Có: `GET /x/vani-pricing-campaign/products/{product}`, `/campaigns`              |
  | `vani.coupon-code`                 | `pdp.before_add_to_cart`                               | Có: `GET /x/vani-coupon-code/products/{product}`                                 |
  | `vani.wishlist`                    | `pdp.after_add_to_cart`, `plp.card_badges.right`       | Có: API của plugin                                                               |
  | `vani.recently-viewed`             | `pdp.after_related_products`                           | Có (lưu ở trình duyệt + `/products?ids=`); không biết plugin bật hay không → G19 |
  | `vani.bundles`                     | `pdp.after_details` (combo của sản phẩm)               | **Một phần**: `GET /x/vani-bundles/bundles` không lọc theo sản phẩm → G20        |
  | `vani.shipping-flat-rate`          | `pdp.after_add_to_cart` (ngưỡng miễn phí giao)         | **Không** ở PDP (chỉ có enricher `cart`) → G20                                   |
  | `vani.tracking-pixels`             | `pdp.after_details`, `plp.before_listing`, layout      | **Không** (mã pixel, sự kiện) → G20                                              |

### G3 — Trang tài khoản do plugin thêm và huỷ đăng ký nhận tin chỉ có trên Blade

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.163, vanishop `42900ef6`) — Owner chọn đề xuất A**; phần huỷ nhận tin tách thành G34 / N3
- Đã sửa: `GET /store` → `account_pages[{plugin, key, label, order}]`. Next: menu tài khoản thêm mục plugin Next có trang (`/tai-khoan/yeu-thich`, `/tai-khoan/ma-giam-gia`, cùng URL Blade), nút tim ở trang sản phẩm.
- Bằng chứng: `modules/Extension/Application/Storefront/AccountPageRegistry.php`; route web `account.unsubscribe`.
- Thực tế: dữ liệu của trang tài khoản plugin ĐÃ có API: `vani.wishlist` (`GET/POST /x/vani-wishlist/items`, `DELETE /items/{product}`, `POST /items/merge`, `GET /ids`), `vani.coupon-code` (`GET /x/vani-coupon-code/mine`). Thiếu: client không biết plugin nào thêm mục vào menu tài khoản, nhãn và thứ tự — `AccountPages::active()` chỉ có cho Blade (`{key, label, url}` với `url` là route Blade). Storefront ngoài phải tự biết từng plugin (bật/tắt thì có từ `GET /store` → `plugins`, G19).
- Đề xuất A (Core, nhỏ): `GET /store` thêm `account_pages[{key, plugin, label, order}]` (plugin đang bật, nhãn theo ngôn ngữ của request, không có `url` Blade). Client hiện mục cho plugin nó hỗ trợ theo đúng nhãn/thứ tự Admin thấy; plugin lạ thì bỏ qua.
- Đề xuất B (không sửa Core): Next làm trang cho plugin đã biết (`wishlist`, `vouchers`) khi `store.plugins` có plugin đó; nhãn tự đặt trong Next.

### G4 — Chưa có tín hiệu làm mới cache cho storefront ngoài

- Mức / Trạng thái / Giai đoạn: major / **Closed (Core 0.5.178), xác minh 2026-12-18** / N6
- Quyết định: Owner chọn webhook revalidate: Core thêm `VANI_STOREFRONT_REVALIDATE_URL` + khoá HMAC, gửi POST có ký kèm danh sách tag qua queue khi dữ liệu công khai đổi (plugin dùng chung); Next có route nhận, kiểm chữ ký, gọi `revalidateTag`.
- Đã triển khai `POST /api/internal/revalidate` và dùng `VANISHOP_REVALIDATE_SECRET`. Tag được xếp hàng sau khi dữ liệu ghi xong; kiểm thử với Next.js production build local. Cần xác nhận queue và cache trên staging khi deploy.
- Xác minh: job `DeliverCacheInvalidation` thật của Core ký và gửi tới Next (dev server), đếm request từ Next tới VaniShop. Tải lại trang dùng cache; `menu:header` chỉ làm mới menu; `brand:*` làm mới nhóm catalog; tag plugin chưa biết làm mới tất cả; sai khoá → 401, cache giữ nguyên. Phần dữ liệu đổi → xếp hàng job do `HeadlessStorefrontTest` kiểm.
- Khi deploy: đặt `VANI_STOREFRONT_REVALIDATE_URL`, `VANI_STOREFRONT_REVALIDATE_SECRET` (Core) trùng `VANISHOP_REVALIDATE_SECRET` (Next), cần queue worker. Next chạy nhiều máy thì phải dùng chung cache. Chưa thử trên staging; thiếu tín hiệu thì cache tự hết hạn (đa số 60 giây).

### G5 — Thiếu dữ liệu sitemap và chuyển hướng slug cho headless

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.178), xác minh 2026-12-18** / N6
- Quyết định: Owner chọn API sitemap: Storefront API thêm `GET /sitemap` (chia trang) và `GET /robots`, dùng lại `SitemapProvider` và `SitemapFilesCache`, URL theo `VANI_STOREFRONT_URL`. Slug cũ đã có `storefront.slug_moved`.
- Đã triển khai `/robots.txt`, `/sitemap.xml`, `/sitemap/{n}.xml` tại Next, lấy từ Storefront API. Next yêu cầu sitemap của ngôn ngữ mặc định theo các route đang hỗ trợ.
- Xác minh: `/robots.txt`, `/sitemap.xml` trên Next trả đúng nội dung; cả 55 URL trong sitemap demo mở trên Next đều 200, không chuyển hướng.

### G6 — `docs/06-api/api.md` lệch so với route thật

- Mức / Trạng thái / Giai đoạn: doc-drift / **Closed (Core 0.5.170)** / N0
- Quyết định: Owner chọn sửa doc theo thực tế: xoá hoặc đánh dấu _Designed_ các endpoint chưa có, bỏ `blocks` khỏi mô tả collection. Không đổi code.
- Đã sửa (Core 0.5.170, vanishop `3a304c68`): api.md bỏ các mục không có route, `store-availability` ghi _Designed_, wishlist ghi đúng `/x/vani-wishlist/*`, collection không có `blocks`.
- Các mục không có route hay OpenAPI: `/catalog/products/{slug}/store-availability`, `/search?filter[...]`, `/me/returns`, `/me/loyalty`.
- Thêm ở N1: `api.md` ghi `GET /collections/{slug}` trả `data.blocks` (`banner`, `before`, `after`), nhưng `responses/collection.json` không có `blocks` và module Storefront/Catalog không sinh khoá này. Trang `/bo-suu-tap/[slug]` chỉ dựng tên, mô tả, ảnh bìa và lưới sản phẩm.

### G7 — Link trong email đơn hàng và thông báo

- Mức / Trạng thái / Giai đoạn: cần xác minh / **Closed — đã xác minh 2026-12-18 (Core `f870e2c0`), không cần sửa Core** / N3
- Rà code: mẫu thông báo đơn hàng mặc định dùng mã đơn và các biến nghiệp vụ, không sinh link xem đơn. Link xác minh/đặt lại mật khẩu dùng origin storefront nếu chưa ghi đè URL. Mẫu tùy chỉnh và các kênh thực tế vẫn cần nghiệm thu trên staging.
- Xác minh: dựng email thật ở chế độ headless (`storefront.url` = Next), mở từng link trên Next và dùng token thật với tài khoản tạm:

  | Email                                | Link                                         | Kết quả trên Next                                             |
  | ------------------------------------ | -------------------------------------------- | ------------------------------------------------------------- |
  | Xác minh đăng ký                     | `/tai-khoan/dang-ky/xac-minh/{token}`        | Tạo tài khoản, đăng nhập                                      |
  | Xác minh email mới                   | `/tai-khoan/xac-minh-email/{token}?email=`   | Xác minh được (email có dấu `+` vẫn đúng)                     |
  | Đặt lại mật khẩu                     | `/tai-khoan/dat-lai-mat-khau/{token}?email=` | Đổi được mật khẩu                                             |
  | Giỏ bỏ quên                          | `/gio-hang`                                  | Mở được                                                       |
  | Yêu thích: có hàng lại, giảm giá     | `/san-pham/{slug}`                           | Mở được                                                       |
  | Mọi email marketing                  | `/huy-nhan-tin/{token}`                      | Mở link chưa huỷ; bấm nút mới huỷ                             |
  | Quy trình tự động (biến `order_url`) | `/tai-khoan/don-hang/{id}`                   | Chưa đăng nhập → trang đăng nhập, giữ đường quay lại đúng đơn |

- Mẫu đơn hàng, giao hàng và điểm thưởng không có link. Bật thêm `en` thì link email thành `/en/…`; Next có từ N6 (2026-12-24).
- Cần nhớ khi vận hành: URL viết tay trong mẫu tuỳ chỉnh không tự đổi theo storefront. Ở production, origin storefront phải có trong `vanishop.storefront.allowed_origins` (hoặc `VANI_STOREFRONT_URL`), nếu không link trỏ về host VaniShop — `vani:security:check` báo `url_unapproved`. Chưa thử gửi qua SMTP/Zalo thật.

### G8 — Link trong response là URL tuyệt đối theo host của VaniShop

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.164, vanishop `6add8c86`) — đóng cùng G36** / N0
- Endpoint: `GET /menus/{location}` (`url`), có thể cả `search/suggestions`, `pages/home`, `store.theme.settings.*_url`
- Thực tế: `"url": "http://vanishop.test/danh-muc/nu"`. Client headless chạy ở origin khác phải tự bỏ host.
- Bằng chứng: `tests/contract/shell.test.ts` (`it.fails GAP-G8`)
- Đề xuất: link nội bộ trả dạng đường dẫn (`/danh-muc/nu`), hoặc thêm `path` bên cạnh `url`.
- Workaround tạm: `lib/vanishop/links.ts#toStorefrontHref` bỏ origin của VaniShop. Đây là trình bày, không phải logic nghiệp vụ.
- Bổ sung (2026-12-05): cùng gốc với G36 — URL khách nhận do Core/plugin tạo đều theo host VaniShop. Sửa G36 bằng URL storefront cấu hình được thì `url` trong API trỏ đúng Next, G8 đóng theo.
- Đã sửa (G36): `url` là URL tuyệt đối trên `VANI_STOREFRONT_URL` (= `STOREFRONT_URL` của Next). `toStorefrontHref` nay chỉ bỏ origin của chính Next; host VaniShop coi là link ngoài (không đoán ngược URL Blade). Contract test `shell.test.ts` (G8, G36) thay `it.fails`.

### G9 — OpenAPI chỉ mô tả response, thiếu phía request

- Mức / Trạng thái / Giai đoạn: **major** / **Closed (Core 0.5.151–0.5.152, vanishop `4f37c5b7`, `fcc140e5`, `c1d1f8ad`)** / N0
- Đã sửa: OpenAPI của Core và plugin khai báo tham số path/query/header và `requestBody`. `StorefrontApiContractTest` đối chiếu khoá mà route thật sự validate với OpenAPI; helper kiểm hợp đồng của plugin bắt tham số path chưa khai báo. `lib/vanishop/client.ts` dùng lại openapi-fetch.
- Thực tế lúc phát hiện (`api/docs/api/openapi/storefront-v1.json`, Core 0.5.150):
  - 28/29 thao tác có `{param}` trong path nhưng không khai báo `parameters`. Plugin cũng vậy: Cms 2/2, Lookbook 1/1, Wishlist 1/1.
  - Không thao tác nào khai báo query (`/products` có hơn 15 tham số lọc chỉ nằm trong `api.md`) hay header (`Idempotency-Key`, `X-Vani-Cart-Token`, `X-Vani-Order-Token`, `X-Vani-Locale`).
  - Chỉ 3/34 thao tác ghi có `requestBody`.
- Hệ quả: kiểu sinh từ spec ghi `path?: never`, nên client có kiểu (openapi-fetch) không gọi được. Thân request (đặt hàng, đăng ký, đổi trả…) không kiểm được bằng hợp đồng.
- Bằng chứng: `npm run typecheck` báo lỗi khi gọi `/menus/{location}` qua openapi-fetch (đã thay bằng `lib/vanishop/client.ts`).
- Đề xuất: bổ sung `parameters` (path/query/header) và `requestBody` cho mọi thao tác, lấy từ FormRequest dùng chung (ADR-044 §2). `StorefrontApiContractTest` kiểm thêm: mọi `{param}` đều được khai báo, mọi thao tác ghi đều có `requestBody`.
- Workaround tạm (đã gỡ): `StorefrontApi.call` tự viết.

### G10 — `store.theme.settings` không có schema

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.171, vanishop `676c4d55`)** / N0
- Quyết định: Owner chọn sinh schema của `settings` từ khai báo trong `theme.json` của theme đang bật, rồi công bố qua `store.v1.json` hoặc endpoint riêng.
- Đã sửa: `GET /store/theme-settings/schema` trả JSON Schema của `theme.settings` sinh từ theme.json của theme đang bật. Next khai báo khoá đọc ở `THEME_SETTING_KEYS` (`lib/vanishop/store.ts`), bỏ workaround. Bằng chứng: `tests/contract/shell.test.ts` (G10, Ajv strict), `StorefrontShellApiTest`.
- Thực tế: schema chỉ ghi `settings: { type: object }`. Khoá đầu/chân trang (`footer.contact_phone`, `footer.payment_methods`…) phải đoán theo `theme.json` của vani-base.
- Đề xuất: mô tả `settings` trong `store.v1.json` theo khai báo `settings` của theme (hoặc thêm endpoint trả schema settings của theme đang hoạt động).

### G11 — Lỗi 404 route lộ câu tiếng Anh của framework

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.170)** / N0
- Quyết định: Owner chọn luôn dùng câu chung: lỗi HTTP do framework sinh trên `/api/*` luôn trả câu `shared::errors` theo locale, kể cả khi debug; chi tiết kỹ thuật chỉ ghi vào log.
- Đã sửa (Core 0.5.170, vanishop `3a304c68`): câu router tự sinh (404 không có route, 405) luôn thành câu chung theo locale, kể cả khi debug. Bằng chứng: `tests/contract/shell.test.ts` (G11), `ApiErrorContractTest`.
- Kịch bản: `GET /menus/khong-ton-tai`
- Mong đợi (`api.md` §2): lỗi HTTP do framework sinh dùng câu chung `shared::errors` theo locale.
- Thực tế: `"message": "The route api/storefront/v1/menus/khong-ton-tai could not be found."`, môi trường `APP_DEBUG=true`. Cần xác minh thêm khi `APP_DEBUG=false`.
- Bằng chứng: `tests/contract/shell.test.ts` (`it.fails GAP-G11`)

### G12 — `id` của sản phẩm là số tự tăng, trái quy ước `public_id`

- Mức / Trạng thái / Giai đoạn: doc-drift / **Closed (vanishop `53544324`, chỉ sửa tài liệu)** / N1
- Owner chọn (2026-12-04): sửa `api.md`. Giỏ, đơn, khoản thanh toán, đổi trả và khách dùng ULID; catalog và mục con (dòng giỏ, dòng đơn, địa chỉ) dùng id số.
- Thực tế: `GET /products` trả `"id": 26` và `/products?ids=12,7` nhận id số. Trong khi đó `api.md` §2 ghi "ID công khai dùng `public_id` (ULID), không lộ ID tự tăng".
- Đề xuất: Owner chọn một trong hai: sửa `api.md` (catalog được phép dùng id số), hoặc đổi sang ULID ở `/v1` trước khi chốt.

### G13 — `store.currency` dùng khoá camelCase

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.153, vanishop `354dfdc1`)** / N0
- Đã sửa: `thousands_separator`, `decimal_separator`, `compact_units`; test hợp đồng đổi từ `it.fails` sang test thường.
- Thực tế: `thousandsSeparator`, `decimalSeparator`, `compactUnits` (schema `store.v1.json` cũng ghi như vậy). `api.md` §2 quy định `snake_case`.
- Bằng chứng: `tests/contract/shell.test.ts` (`it.fails GAP-G13`)
- Đề xuất: đổi sang snake_case. Đây là thay đổi phá vỡ, nên làm trước khi có client thật, theo ADR-010.

### G14 — Schema response còn 20 chỗ không mô tả phần tử

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.154, vanishop `71c54921`)** / N1
- Đã sửa: 19 node được mô tả. `StorefrontApiContractTest` bắt node mảng/object không mô tả phần tử; ngoại lệ duy nhất là `theme.settings` (G10).
- Thực tế (Core 0.5.153): mảng không có `items`, hoặc object không có `properties`/`additionalProperties`. Kiểu sinh ra là `unknown[]` hoặc `Record<string, never>`:
  - `products-meta.v1.json`: `facets.brands`, `facets.attributes`, `filters[].options`
  - `product.v1.json`: `videos`, `slugs`, `variants[].extensions`
  - `category.v1.json`: `children`, `slugs`
  - `cart.v1.json`: `lines[].options`
  - `order.v1.json`: `shipments[].events`, `returns[].attachments`, `returnable.lines`
  - `payment.v1.json` / `order-placed.v1.json`: `action.instructions`, `error`
  - `store.v1.json`: `theme.settings` (G10)
- Bằng chứng: `tests/contract/catalog-query.test.ts` (`// GAP-G14`).
- Đề xuất: mô tả `items` / `additionalProperties` theo response thật. `StorefrontApiContractTest` thêm luật: mọi node `array` có `items`, mọi node `object` có `properties` hoặc `additionalProperties`. Ngoại lệ có lý do: `theme.settings` (G10), `extensions` (do plugin quyết định).

### G15 — Dữ liệu khối trang chủ không có schema theo loại khối

- Mức / Trạng thái / Giai đoạn: major / **Closed (Core 0.5.172, vanishop `f1049002` + plugin `9ec7f2bc`)** / N1
- Đã sửa: khối Core có `schemas/storefront/blocks/<type>.v1.json` (`components.schemas["block.<type>"]`); 5 plugin công bố `block.<type>` trong `openapi.json` (`vani.storefront-extras` thêm `openapi.json` không route). `home.json` dùng `oneOf` theo `type`, nhánh mặc định cho khối không phải của Core. `StorefrontBlockContract` kiểm dữ liệu khối khớp schema; luật G14 quét cả `responses/` và `blocks/`. Next: `lib/vanishop/blocks.ts` sinh kiểu từ spec (`BLOCK_TYPES`), `Contract` kiểm `data` từng khối theo schema loại khối (cả khối plugin), trang chủ dựng đủ 17 loại khối (thêm hero, rich_text, brand_grid, markdown, lưới danh mục, bộ sưu tập nổi bật, video, chiến dịch, combo).
- Quyết định: Owner chọn schema theo loại khối: `schemas/storefront/blocks/<type>.v1.json`, khối của plugin khai báo trong `openapi.json` của plugin, `home.json` dùng `oneOf` theo `type` và có nhánh mặc định, luật G14 quét thêm `responses/`.
- Endpoint: `GET /pages/home`
- Thực tế: `responses/home.json` ghi `data[].data: { type: object }`. Dữ liệu của 8 loại khối đang dùng (`product_grid`, `extras_*`…) và khối do plugin thêm không có schema. Luật G14 không bắt được vì chỉ quét `schemas/storefront/*.json`, không quét `responses/`.
- Hệ quả: client headless phải đoán cấu trúc từng khối theo response thật; loại khối mới hay đổi trường sẽ vỡ âm thầm.
- Đề xuất: mỗi loại khối công bố JSON Schema (`schemas/storefront/blocks/<type>.v1.json`, plugin trong `openapi.json` của plugin). `home.json` dùng `oneOf` theo `type` và có nhánh mặc định cho khối lạ. Mở rộng luật G14 sang `responses/`.
- Workaround tạm (đã gỡ): `lib/vanishop/blocks.ts` (`// GAP-G15`), khối không nhận ra thì bỏ qua.

### G16 — API trả 404 cho slug cũ và sản phẩm ngừng bán; Blade trả 301 và 410

- Mức / Trạng thái / Giai đoạn: major / **Closed (Core 0.5.155, vanishop `7f6d5719`)** / N1
- Đã sửa: `products|categories|brands/{slug}` với slug cũ → 404 `storefront.slug_moved` (`details.slug`); sản phẩm ngừng bán → 410 `storefront.product_discontinued` (`details.name`, `details.category_slug`). Blade và API dùng chung `MovedCatalogPages`. Next: `lib/vanishop/catalog.ts#lookup`, `lib/catalog/lookup.ts` chuyển hướng vĩnh viễn (giữ query); trang ngừng bán gợi ý cùng danh mục, `noindex` (App Router không đặt được mã 410 cho trang — giới hạn của Next).
- Endpoint: `GET /products/{slug}`
- Thực tế: `modules/Storefront/Http/Controllers/Web/ProductController.php:28-43` chuyển slug đã đổi sang slug mới (301), sản phẩm ngừng bán trả 410 kèm gợi ý cùng danh mục. `Api/ProductController.php:57` chỉ `abort_if(null, 404)`. Đây là logic nghiệp vụ chỉ có ở Blade (trái R37).
- Hệ quả: storefront headless mất SEO khi đổi slug, và không phân biệt được "không tồn tại" với "ngừng bán".
- Đề xuất: lỗi 404 có `details`: `{ "redirect_slug": "<slug mới>" }` khi slug đã đổi; mã lỗi riêng `catalog.product_discontinued` (410) với `details.category_slug` để client gọi `/products?category=`. Ghi vào `api.md` và OpenAPI.
- Workaround tạm: không có. `app/san-pham/[slug]` trả 404 (`// GAP-G16` ở `lib/vanishop/catalog.ts#getProduct`).

### G17 — Response có trường mà schema không mô tả

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.155, vanishop `7f6d5719`)** / N1
- Đã sửa: schema mô tả các trường dưới đây và thêm trường khác mà luật mới bắt được (`quote`/`order` `lines[].options`, `order` `lines[].image_url|compare_at`, `shipping_address.*_code`, `returns[].reason`, `/me/export`). `StorefrontApiContractTest` dùng `JsonSchemaSubset` chế độ đóng: response có trường ngoài schema là test đỏ. Next: gỡ kiểu tự khai ở `catalog.ts`; `tests/contract/undocumented.test.ts` thành test thường.
- Thực tế (Core 0.5.154, dữ liệu demo):
  - `GET /brands`: `data[].logo_srcset`
  - `GET /brands/{slug}`: `logo_srcset`, `meta_title`, `meta_description`
  - `GET /categories/{slug}`: `breadcrumb`
  - `GET /products`: `data[].price.price_list_codes`
  - `GET /products/{slug}`: `extensions` (cấp sản phẩm), `price.price_list_codes`
- Hệ quả: kiểu sinh ra thiếu trường nên trang danh mục (breadcrumb) và thương hiệu (SEO) phải tự khai kiểu.
- Bằng chứng: `tests/contract/undocumented.test.ts` (`it.fails GAP-G17`); `lib/vanishop/contract.ts#undocumented` cảnh báo mỗi request.
- Đề xuất: mô tả các trường trên trong schema. `StorefrontApiContractTest` thêm luật: response thật không có khoá ngoài `properties` (trừ node có `additionalProperties`).
- Workaround tạm: `lib/vanishop/catalog.ts` mở rộng kiểu `Category`, `Brand` (`// GAP-G17`).

### G18 — `viewer_id` của beacon lượt xem bị bỏ khi gọi từ BFF

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.170)** / N1
- Quyết định: Owner chọn nhận `viewer_id` khi request đến từ proxy tin cậy hoặc có khoá storefront tin cậy (G23).
- Đã sửa (Core 0.5.170, vanishop `3a304c68`): `viewer_id` được tin khi request qua proxy trong `VANI_TRUSTED_PROXIES` hoặc có storefront key tin cậy. Next không đổi gì (BFF đã gửi `viewer_id`); production cần IP máy chủ Next trong `VANI_TRUSTED_PROXIES`. Bằng chứng: `ProductViewsTest` (G18).
- Endpoint: `POST /products/views`
- Thực tế: `Api/ProductViewController` chỉ dùng `viewer_id` khi request có phiên web cùng nguồn; BFF không có phiên nên VaniShop lọc trùng theo IP + User-Agent. BFF chuyển IP và trình duyệt của khách (`X-Forwarded-For`, `User-Agent`), nên khi máy chủ Next nằm trong `VANI_TRUSTED_PROXIES` việc lọc trùng vẫn đúng theo khách, chỉ kém chính xác hơn (nhiều khách chung IP và trình duyệt bị gộp).
- Đề xuất: nhận `viewer_id` cả khi request đến từ proxy tin cậy (`$request->isFromTrustedProxy()`).
- Workaround tạm: không cần; BFF vẫn gửi `viewer_id` (cookie httpOnly `vs_viewer`).
- Lưu ý triển khai (không phải gap): rate limit theo IP của giỏ, checkout, beacon cần `VANI_TRUSTED_PROXIES` chứa IP máy chủ Next, nếu không mọi khách chung một hạn mức.

### G19 — Storefront ngoài không biết tính năng plugin nào đang bật

- Mức / Trạng thái / Giai đoạn: major / **Closed (Core 0.5.156, vanishop `217ffa5b`; `vani.recently-viewed` 1.0.3 `89db2ae4`)** / N1
- Đã sửa: `GET /store` → `plugins`: plugin đang bật có Storefront API, trang, slot `vani.storefront.*` hoặc enricher → cài đặt công khai (`PluginServiceProvider::storefrontSettings()`; không bao giờ trả `secret`/`media`). Next: `lib/vanishop/store.ts#pluginSettings`; "Đã xem gần đây" chỉ hiện khi plugin bật. Test `tests/contract/shell.test.ts`.
- Thực tế: `GET /store` không có danh sách plugin storefront đang bật hay cài đặt hiển thị của chúng. Blade biết qua slot (plugin tắt thì slot rỗng). Headless phải đoán: "Đã xem gần đây" (`vani.recently-viewed`, cài đặt `recent_on_cart`), wishlist, mã giảm giá trên PDP…
- Đề xuất: `store.features` (hoặc `store.plugins`): plugin id → cài đặt công khai, do plugin khai báo (tương tự `StorefrontEnricher` nhưng cho cấp cửa hàng).
- Workaround tạm: `components/product/recently-viewed.tsx` luôn hiện (`// GAP-G19`).

### G20 — Dữ liệu của một số slot PDP/PLP chưa có trên API

- Mức / Trạng thái / Giai đoạn: minor / **Closed (vanishop `c803bf93`, Next `c336e65`)** / N1 (dựng ở N5)
- Quyết định: Owner chọn làm cả bốn phần: Bundles `?product=`, banner danh mục CMS, ngưỡng miễn phí giao qua `storefrontSettings()`, cấu hình pixel công khai qua `storefrontSettings()`.
- Đã sửa: vani.bundles 1.5.4 `?product=`, vani.cms 1.9.13 `GET /category-banners/{category}`, vani.shipping-flat-rate 1.2.6 và vani.tracking-pixels 1.1.3 công bố cài đặt qua `storefrontSettings()`. Next: khung "Mua trọn bộ" và ngưỡng miễn phí giao ở trang sản phẩm, banner danh mục. Dữ liệu sự kiện đo lường tách thành G41.
- Cập nhật 2026-12-09 (Core 0.5.181 → 0.5.195): banner danh mục chuyển sang `vani.store-contents`, đọc từ `extensions["vani.store-contents"].banner` của `GET /categories/{slug}` (`catalogBanner()`), endpoint `/x/vani-cms/category-banners` bỏ; phí giao cố định bỏ `free_over` (miễn phí giao là khuyến mãi của `vani.promotion-rules`), nên dòng ngưỡng ở trang sản phẩm bỏ như Blade; thanh thông báo đầu trang đọc `extensions["vani.store-contents"].announcement` của `GET /store` (`storeAnnouncement()`), theme không còn `settings.header`.
- Thực tế (rà G2):
  - `vani.cms` banner đầu trang danh mục (`plp.before_listing`): không có API.
  - `vani.bundles`: `GET /x/vani-bundles/bundles` không lọc theo sản phẩm; PDP phải tải mọi combo.
  - `vani.shipping-flat-rate`: ngưỡng miễn phí giao trên PDP chỉ có trong slot Blade (enricher chỉ cho `cart`).
  - `vani.tracking-pixels`: mã pixel và sự kiện chỉ chèn qua slot Blade.
- Đề xuất: Cms thêm enricher hoặc endpoint banner theo danh mục; Bundles thêm `?product=`; ShippingFlatRate công bố ngưỡng qua `storefrontSettings()`; TrackingPixels công bố cấu hình công khai qua `storefrontSettings()` (G19 đã có).

### G21 — `GET /orders/{order}` không có khoản thanh toán hiện hành

- Mức / Trạng thái / Giai đoạn: major / **Closed (Core 0.5.157, vanishop `201fafba`)** / N2
- Đã sửa: `GET /orders/{order}`, `/me/orders/{order}` có `payment` (`payment.v1`, mới nhất, `null` khi không có). Next: `getOrder` trả đơn kèm `payment`, cookie `vs_orders` chỉ còn token. Test `tests/contract/cart-checkout.test.ts` (ghi).
- Thực tế: trang đơn Blade (`Web/OrderController::show`) đọc `Payments::latestForOrder()` để hiện trạng thái, mã QR, hướng dẫn chuyển khoản và nút thanh toán lại. `order.v1` không có `payment`; `payment.id` chỉ có trong phản hồi đặt hàng. Storefront ngoài tải lại trang đơn (hoặc mở từ thiết bị khác, từ link email) thì mất QR/hướng dẫn.
- Đề xuất: `GET /orders/{order}` (và `/me/orders/{id}`) thêm `payment` = khoản thanh toán mới nhất theo `payment.v1` (cùng `PaymentPresenter` với Blade).
- Workaround tạm: BFF nhớ `payment.id` cùng token xem đơn trong cookie httpOnly `vs_orders` (`lib/vanishop/checkout.ts`, `// GAP-G21`); chỉ đúng trên trình duyệt đã đặt.

### G22 — `payment.amount` thiếu `formatted`

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.157, vanishop `201fafba`)** / N2
- Đã sửa: `payment.amount` và `total` của phản hồi đặt hàng có `formatted`. Next dùng `formatted`, bỏ `formatAmount`.
- Thực tế: `payment.v1.json` `amount` = `{amount, currency}` (`PaymentPresenter.php:20`), trong khi `api.md` §2 quy định tiền là `{amount, currency, formatted}` như mọi chỗ khác.
- Đề xuất: dùng `MoneyFormatter::toArray()` như các presenter khác; thêm `formatted` vào schema.
- Workaround tạm: `components/checkout/payment-action.tsx#formatAmount` (`// GAP-G22`).

### G23 — Rate limit chung 240/phút/IP tính cả request SSR của máy chủ Next

- Mức / Trạng thái / Giai đoạn: major / **Closed (Core 0.5.162, vanishop `092be63d`; plugin `48a7f3b1`)** / N6 (vận hành)
- Đã sửa: header `X-Vani-Storefront-Key` khớp `VANI_STOREFRONT_KEYS` → hạn mức `VANI_RATE_STOREFRONT_TRUSTED` (mặc định 3000/phút) theo khoá. Next gửi `VANISHOP_STOREFRONT_KEY` chỉ với request không thay mặt khách (không IP khách, không token); request của khách vẫn tính theo IP khách. Plugin khai 429 cho mọi thao tác (kiểm bằng `assertRoutesDocumented`). Giới hạn riêng từng route (tạo giỏ, đăng nhập…) vẫn theo IP — test ghi dữ liệu chạy liên tiếp vẫn có thể chạm.
- Thực tế: mọi route Storefront API có `throttle:storefront-api` (`RateLimits::perMinuteByIp`, `VANI_RATE_STOREFRONT_API` mặc định 240). BFF chuyển IP khách cho thao tác ghi, nhưng trang dựng phía server và dùng cache chung (catalog, trang chủ) gọi API không gắn với khách nào → tính vào IP máy chủ Next. Khi chạy test hợp đồng liên tiếp đã gặp 429 trên cả GET `/store`.
- Đề xuất: khoá máy chủ tin cậy cho storefront ngoài (vd. header `X-Vani-Storefront-Key` khớp cấu hình) → hạn mức riêng hoặc theo `X-Forwarded-For` của khách; hoặc tài liệu hoá việc nâng `VANI_RATE_STOREFRONT_API` cho IP máy chủ Next.
- Workaround tạm: không. Cache của Next (`revalidate` 60s) giảm số lần gọi; `tests/contract` gộp thao tác để ít tạo giỏ.
- Bổ sung (2026-12-05, N3): chạy contract + E2E liên tiếp lại chạm 429 (cả `/auth/*` và ví voucher). `openapi.json` của plugin (vd. CouponCode `wallet`, có `throttle:60,1`) không khai 429.

### G24 — Hướng dẫn thanh toán chỉ có khoá, không có nhãn

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.158 / Extension API 1.71.0, vanishop `7b1aaf25`; `vani.vietqr` 0.2.4 `b03026a5`)** / N2
- Đã sửa: `payment.action.instruction_labels` (khoá → nhãn theo ngôn ngữ của request); `PaymentInitiation::INSTRUCTION_KEYS` là bộ khoá chuẩn. Next hiện nhãn từ API, bỏ bảng nhãn tự gắn. Phát hiện thêm khi sửa: khoá VietQR (`bank_id`, `content`) không có bản dịch nên trang Blade cũng hiện sai; plugin đã đổi sang khoá chuẩn.
- Thực tế: `payment.action.instructions` là map khoá → giá trị (`bank`, `account_number`, `account_name`, `amount`, `transfer_content`…; schema `payment.v1` để ngỏ `additionalProperties`, cổng của plugin có thể thêm khoá). Trang Blade dịch khoá bằng `storefront::payment.<khoá>`; API không trả nhãn nên storefront ngoài không hiển thị đúng được khoá nó chưa biết, và không theo ngôn ngữ của request.
- Đề xuất: `instructions` thành danh sách `[{key, label, value}]` (nhãn theo `Accept-Language`), hoặc thêm `instruction_labels` cạnh map hiện có để không phá client cũ.
- Workaround tạm: `components/checkout/payment-action.tsx#INSTRUCTION_LABELS` gắn nhãn tiếng Việt cho 5 khoá đã biết, khoá lạ hiện nguyên (`// GAP-G24`).

### G25 — Plugin không khai báo được trường bổ sung cho checkout qua API

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.159)** / N2
- Đã sửa: `PluginServiceProvider::checkoutFields()` (Core 0.5.159 / Extension API 1.72.0, vanishop `0159516e`): Core kiểm `extra` theo khai báo, `quote.extra_fields` cho form, Blade dựng ô nhập từ cùng khai báo. Next: `components/checkout/extra-fields.tsx` dựng ô theo `extra_fields`, gửi `extra`, lỗi gắn đúng ô. Dữ liệu demo chưa có plugin nào khai báo trường.
- Thực tế: `POST /checkout/{cart}/orders` nhận `extra{<plugin id>: {<trường>: giá trị}}`, nhưng plugin chỉ thêm ô nhập bằng slot Blade (`vani.storefront.checkout.*` trả HTML, vd. `<input name="extra[vani.gift][message]">`). Không có API nào cho biết plugin cần trường gì (khoá, nhãn, kiểu, bắt buộc), nên storefront ngoài không dựng được form. Hiện chưa plugin nào dùng `extra` (chỉ fixture trong test), nên chưa chặn việc gì.
- Đề xuất: plugin khai báo trường checkout (khoá, nhãn theo ngôn ngữ, kiểu, bắt buộc, giới hạn) qua `PluginServiceProvider`; `quote` trả `extra_fields[]`; Core kiểm `extra` theo khai báo (thay cho tự kiểm trong hook `vani.checkout.before_validate`).
- Workaround tạm: không. Next không gửi `extra`.

### G26 — Schema ví voucher (plugin CouponCode) không mô tả `discount.currency`

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.159)** / N2
- Đã sửa: `wallet.json` có `discount.currency` (`vani.coupon-code` 0.1.7, vanishop `b024b21d`); `StorefrontApiContract::assertResponse()` của Core kiểm chế độ đóng (0.5.159), nhờ đó bắt thêm `vani.cms` thiếu `cover_srcset/width/height` (1.9.10).
- Thực tế: `GET /x/vani-coupon-code/carts/{cart}/wallet` trả `data[].discount` = `{amount, currency, formatted}` đúng quy ước tiền, nhưng `custom/plugin/CouponCode/schemas/wallet.json` chỉ khai `amount`, `formatted`. Lớp kiểm hợp đồng của Next báo `$.data[].discount.currency` không có trong schema (cùng loại G17, nhưng `StorefrontApiContractTest` chế độ đóng chưa áp cho API của plugin).
- Đề xuất: thêm `currency` (bắt buộc) vào schema của plugin; cân nhắc cho helper `StorefrontApiContract` của plugin dùng chế độ đóng.
- Workaround tạm: không cần — Next chỉ hiện `formatted`.

### G27 — `GET /me/delete` → `blockers[]` không mô tả phần tử

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.160, vanishop `81e66af0`)** / N3
- Đã sửa: `deletion.json` mô tả `blockers[]` = `{type, reference, label}`. Next đọc `label` trực tiếp.
- Thực tế: `responses/deletion.json` khai `blockers: {type: array}` không có `items`; VaniShop trả `{type, reference, label}` (`CustomerRejected::deletionBlocked`). Client không biết dạng phần tử nếu chỉ đọc hợp đồng.
- Đề xuất: thêm `items` `{type, reference, label}` (bắt buộc) vào schema; cùng dạng cho `details.blockers` của lỗi `customer.deletion_blocked`.
- Workaround tạm: `app/tai-khoan/xoa/page.tsx#blockerLabel` đọc `label` nếu có (`// GAP-G27`).

### G28 — Ví voucher (plugin CouponCode) không nhận khách đăng nhập

- Mức / Trạng thái / Giai đoạn: major / **Closed (Core 0.5.160, vanishop `81e66af0`)** / N3
- Đã sửa: mọi route `storefrontRoutes()` của plugin có sẵn `vani.customer:optional` (Core); `vani.coupon-code` 0.1.8 khai 401/404. Next gọi ví cả khi đã đăng nhập.
- Thực tế: `GET /x/vani-coupon-code/carts/{cart}/wallet` với giỏ của khách đăng nhập (`/me/cart`) + `Authorization: Bearer` → `404 cart.not_found`, trong khi `GET /carts/{cart}` cùng Bearer trả giỏ. Route của plugin thiếu middleware `vani.customer:optional` nên `CartService` không thấy khách là chủ giỏ. Mã 404 cũng chưa khai trong `openapi.json` của plugin. Hệ quả: khách đăng nhập trên storefront ngoài không thấy ví voucher (gồm mã riêng của mình).
- Đề xuất: thêm `vani.customer:optional` cho route `wallet`; khai 404 trong `openapi.json`. Cân nhắc kiểm tra kiến trúc: route Storefront API của plugin nhận `carts/{cart}` phải có `vani.customer:optional`.
- Workaround tạm: `lib/vanishop/coupons.ts#getWallet` không gọi ví khi đã đăng nhập (`// GAP-G28`).

### G29 — `POST /auth/login` trả `meta.cart_id` mà schema không mô tả

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.160, vanishop `81e66af0`)** / N3
- Đã sửa: `customer-session.json` có `meta.cart_id`; `StorefrontApiContractTest` gọi đăng nhập kèm `cart_id`.
- Thực tế: đăng nhập kèm `cart_id` (gộp giỏ) trả thêm `meta.cart_id`; `responses/customer-session.json` không có trường này (lớp kiểm hợp đồng của Next cảnh báo). Có thể cả `/auth/register`, `/auth/register/verify`, `/auth/register/verify-otp`.
- Đề xuất: thêm `meta.cart_id` (`string|null`: giỏ của khách sau khi gộp) vào schema; `StorefrontApiContractTest` gọi đăng nhập có `cart_id` để chế độ đóng bắt được.
- Workaround tạm: không cần — Next đọc giỏ qua `GET /me/cart`.

### G30 — Đăng nhập OTP (plugin PhoneOtpLogin) không gộp giỏ vãng lai

- Mức / Trạng thái / Giai đoạn: major / **Closed (Core 0.5.161 / Extension API 1.73.0, vanishop `57560bc6`; plugin vani.phone-otp-login 1.0.5 `fd71a247`)** / N3
- Đã sửa: contract `#[PluginApi]` `Modules\Customer\Contracts\CustomerApiSignIn` (Core `/auth/*` dùng chung); `otp/verify` nhận `cart_id` + `X-Vani-Cart-Token`, trả `meta.cart_id`; giỏ sai → `404 cart.not_found` (Core `/auth/login`, `/auth/register*` cũng khai 404 này). Next gửi giỏ vãng lai rồi bỏ cookie `vs_cart` như đăng nhập email; bỏ thông báo "giỏ không được gộp". Core 0.5.162: giỏ được kiểm trước khi tạo phiên (`CustomerApiSignIn::assertCart`) — giỏ sai trả 404 mà không tiêu mã OTP, không sinh token (Owner duyệt 2026-12-05).
- Thực tế: `POST /x/vani-phone-otp-login/otp/verify` chỉ nhận `{phone, code, device}`; không nhận `cart_id` + `X-Vani-Cart-Token`, không trả `meta.cart_id`. Các đường đăng nhập của Core (`/auth/login`, `/auth/register*`, `/auth/social/*/complete`) đều gộp qua `Carts::attachToCustomer`. Trang Blade của plugin gộp được vì đi qua `CustomerSignIn::signIn` (phiên web) — headless không có đường tương đương. `Carts` không phải `#[PluginApi]` (chỉ `CartKey` có), nên plugin không tự sửa được.
- Đề xuất (Core, tăng Extension API minor): đưa một hợp đồng `#[PluginApi]` cho phản hồi phiên khách của API, ví dụ `Modules\Customer\Contracts\CustomerApiSession::respond(Request, array $session, ?string $cartId): JsonResponse` (dùng chung với `AuthController::respond`: gộp giỏ theo `cart_id` + `X-Vani-Cart-Token`, trả `meta.cart_id` theo `customer-session.json`). Plugin PhoneOtpLogin (bump patch, `requires` Extension API mới) nhận `cart_id` trong body `otp/verify` và gọi hợp đồng đó; `openapi.json` khai báo `cart_id`.
- Workaround tạm (`GAP-G30`): Next không gửi `cart_id`; giữ cookie giỏ vãng lai `vs_cart` (không xoá) để đăng xuất vẫn thấy lại giỏ; form OTP báo trước "giỏ hiện tại không được gộp" khi giỏ vãng lai có hàng. Test `it.fails("GAP-G30 …")` trong `tests/contract/account.test.ts`.

### G31 — `openapi.json` của plugin không khai báo thân của phản hồi lỗi

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.161, vanishop `57560bc6`; plugin `fd71a247`)** / N3
- Đã sửa: 19 mã lỗi của 6 plugin `$ref` `error.v1.json`; `StorefrontApiContract::assertRoutesDocumented()` + arch test `StorefrontApiFirstTest` đỏ khi mã 4xx/5xx thiếu thân. 429 của plugin vẫn chưa khai (ghi ở G23).
- Thực tế: 19/19 mã lỗi 4xx trong `openapi.json` của plugin (Cms 3, CouponCode 3, Lookbook 1, PhoneOtpLogin 4, PricingCampaign 1, Wishlist 7) chỉ có `description` ("lỗi theo error.v1 của Core"), không có `content`. Spec của Core `$ref` `error.v1.json` cho mọi lỗi. Lớp kiểm hợp đồng của Next báo "mã 422 không khai báo thân response" (production chỉ cảnh báo; `unwrap` vẫn ném `VaniApiError` đúng mã), client sinh type không có kiểu lỗi.
- Đề xuất: mỗi lỗi của plugin khai báo `content.application/json.schema.$ref: ../../../docs/api/schemas/integration/error.v1.json` (cùng cách plugin đã `$ref` `customer-session.json`); kiểm tra spec plugin trong `tests/Architecture` (hoặc `vani:plugin:check`) bắt mã 4xx/5xx thiếu `content`; bump patch từng plugin. Có thể gộp khai báo 429 (ghi chú ở G23).
- Workaround tạm: không — ca `it.fails("GAP-G31 …")` trong `tests/contract/account.test.ts`.

### G32 — `GET /auth/social` và `POST /auth/social/{provider}/start` trả schema chung `data.json`

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.162, vanishop `092be63d`)** / N3
- Đã sửa: `responses/social-providers.json` (`data[{code, label}]`), `social-start.json` (`data{url, state}`); `StorefrontApiContractTest` gọi đủ ba thao tác với nhà cung cấp giả. Next: nút đăng nhập ở `/tai-khoan/dang-nhap` (ẩn khi không có nhà cung cấp), callback `/tai-khoan/dang-nhap/mxh/{provider}` (kiểm `state` bằng cookie httpOnly, gộp giỏ).
- Thực tế: hai thao tác duy nhất của Storefront API v1 trả `responses/data.json` (`data: object|array`, không mô tả phần tử). Client không biết phần tử nhà cung cấp có gì (mã, tên hiển thị, biểu tượng?) và URL chuyển hướng của `start` nằm ở khoá nào; type sinh ra là `Record<string, unknown> | unknown[]`. `/auth/social/{provider}/complete` thì đã có `customer-session.json`.
- Đề xuất: schema riêng `responses/social-providers.json` (`data[]: {code, label, …}`) và `responses/social-start.json` (`data: {redirect_url, state?}`); `StorefrontApiContractTest` kiểm `GET /auth/social` ở chế độ đóng (demo đang trả `[]` nên cần một provider giả trong test).
- Workaround tạm: không — Next chưa làm nút đăng nhập mạng xã hội (demo đóng băng, không có nhà cung cấp). Làm khi G32 đóng.

### G33 — `GET /me/prices` không mô tả giá trị của map `prices` / `products`

- Mức / Trạng thái / Giai đoạn: major / **Closed (Core 0.5.162, vanishop `092be63d`)** / N3
- Đã sửa: `member-prices.json` khai `additionalProperties` (biến thể → tiền, sản phẩm → khoảng giá như thẻ); `api.md` có dòng `/me/prices`; contract test với nhóm giá. Next: BFF `/api/account/prices`, trang sản phẩm hiện giá thành viên của biến thể, lưới sản phẩm điền khoảng giá khi cửa hàng ẩn giá.
- Thực tế: `responses/member-prices.json` chỉ nói `prices`, `products` là "map theo khoá (id hoặc mã)" — không có `additionalProperties`, không rõ khoá là id variant hay SKU, giá trị là money `{amount, currency, formatted}` hay khoảng giá `{min, max}`. `docs/06-api/api.md` không có dòng `/me/prices`; không nói khi nào client cần gọi (trang danh mục/PDP cache công khai rồi cá nhân hoá?) và `/products` gửi Bearer đã trả giá thành viên hay chưa.
- Đề xuất: `prices.additionalProperties` = money (khoá = variant id), `products.additionalProperties` = khoảng giá theo schema `price` của thẻ sản phẩm (khoá = product id); thêm dòng `/me/prices` vào api.md (mục đích, quan hệ với `/products` + Bearer, `group`); `StorefrontApiContractTest` gọi với khách có nhóm giá ở chế độ đóng.
- Workaround tạm: không — Next chưa hiện giá thành viên. Làm khi G33 đóng.

### G34 — Link huỷ nhận tin trong email luôn trỏ về trang Blade của VaniShop

- Mức / Trạng thái / Giai đoạn: major / **Closed (Core 0.5.163, vanishop `42900ef6`)** / N3
- Đã sửa: token `<mã công khai>.<kênh>.<HMAC>` không hết hạn, `VANI_CUSTOMER_UNSUBSCRIBE_URL` (có `{token}`; trống → trang Blade có chữ ký như cũ), `POST /auth/unsubscribe {token}` → `{channel}`, token sai → `422 customer.unsubscribe_invalid`. Next: trang `/huy-nhan-tin/{token}` (hỏi lại rồi mới gọi API).
- Thực tế: `CustomerAccountService::unsubscribeUrl()` tạo URL có chữ ký Laravel (`URL::signedRoute('storefront.account.unsubscribe')`) — luôn là domain VaniShop, trang Blade (GET hỏi lại, POST huỷ). Không cấu hình được như `VANI_CUSTOMER_VERIFY_URL`/`RESET_URL`, không có endpoint Storefront API. Cửa hàng headless: khách bấm link trong email sang domain/giao diện khác; nếu chỉ công khai storefront Next thì link hỏng.
- Đề xuất: (1) token huỷ nhận tin mờ (HMAC theo khách + kênh, không hết hạn hoặc hạn dài — link trong email cũ vẫn phải dùng được); (2) `VANI_CUSTOMER_UNSUBSCRIBE_URL=<storefront>/huy-nhan-tin/{token}` (trống → giữ URL Blade như hiện tại); (3) `POST /auth/unsubscribe {token}` → `200 {channel}` (không cần đăng nhập, rate limit theo IP; GET không có tác dụng — client hỏi lại rồi mới POST như Blade). Trang Blade dùng cùng service.

### G35 — Core chưa có chế độ headless (tắt storefront Blade)

- Mức / Trạng thái / Giai đoạn: blocker (vận hành headless) / **Closed (Core 0.5.164, vanishop `6add8c86`) — Owner duyệt "Thêm chế độ headless"** / N6
- Bối cảnh: Owner 2026-12-05 — mọi tính năng của `vanishop-nextjs` nằm trong Next, không chuyển về Blade, vì bật headless sẽ tắt Blade.
- Thực tế: không có cấu hình nào tắt storefront Blade (`grep headless` trong `config/` và `modules/` chỉ thấy chú thích). Route web của storefront (`/san-pham`, `/tai-khoan`, `/thanh-toan`, `/p/<plugin>/…`, `/payments/{code}/return`, `/tai-khoan/huy-nhan-tin/…`) luôn bật. Các mặc định "trống → trang Blade" (`VANI_CUSTOMER_VERIFY_URL`, `RESET_URL`, `VERIFY_EMAIL_URL`, `UNSUBSCRIBE_URL`) sẽ thành link chết khi tắt Blade mà quên cấu hình.
- Đề xuất: cấu hình `VANI_STOREFRONT_MODE=native|headless` (mặc định `native`). `headless`: không đăng ký route web của storefront và trang plugin (`storefrontPages`, `accountRoutes`); Admin, Storefront API, Integration API, callback/IPN, webhook giữ nguyên. Bắt buộc có URL storefront (G36) — `vani:security:check`/health báo lỗi nếu thiếu. Sitemap/robots của Blade tắt theo (G5).
- Workaround tạm: không.
- Đã sửa: `VANI_STOREFRONT_MODE=headless` → mọi route web `storefront.*` (Core, trang plugin, form, sitemap, robots, `/_vani/*`) trả 404. Khác đề xuất một điểm: route vẫn **đăng ký** (chỉ chặn khi request tới) vì Core cần tên route để sinh URL trên origin của Next (G36). `vani:security:check` báo lỗi khi thiếu/sai URL; `/health` → `storefront: degraded`. Dev local đã bật `headless` + `VANI_STOREFRONT_URL=http://localhost:3000` (`vanishop/.env`). Sitemap/robots cho Next vẫn là G5.

### G36 — URL khách nhận do Core/plugin tạo luôn trỏ về trang Blade

- Mức / Trạng thái / Giai đoạn: major / **Closed (Core 0.5.164, vanishop `6add8c86`) — Owner chọn `VANI_STOREFRONT_URL`** / N6
- Thực tế: `LocalizedUrls::route('storefront.*')` / `vani_route()` sinh URL tuyệt đối theo host VaniShop, dùng cho:
  - Trường `url` trong Storefront API: menu, `search/suggestions` (`url`, `search_url`), link type (sản phẩm, danh mục, bộ sưu tập, thương hiệu), CMS (`ContentPresenter`, `Navigation`), Lookbook (G8).
  - Email của plugin: `vani.abandoned-cart` `cart_url` (`CartReminder`), `vani.wishlist` `product_url` (`WishlistAlerts`) — không cấu hình được.
  - Email tài khoản và huỷ nhận tin: chỉ trỏ về Next khi đặt từng biến `VANI_CUSTOMER_*_URL`.
  - Trả về từ cổng thanh toán (G1).
- Đề xuất: `VANI_STOREFRONT_URL` = origin của storefront công khai. Đặt thì mọi URL storefront tuyệt đối (`LocalizedUrls::route('storefront.*')`, `vani_route()`) dùng origin này — Next dùng cùng scheme URL với Blade (PLAN D2) nên đường dẫn khớp; các `VANI_CUSTOMER_*_URL` mặc định theo đó (`<storefront>/tai-khoan/dang-ky/xac-minh/{token}`…, `<storefront>/huy-nhan-tin/{token}`). Return URL cổng thanh toán (G1) về `<storefront>/don-hang/{id}` kèm token đơn qua cơ chế riêng (không lộ token trên URL lâu dài — cần thiết kế ở G1). Trường `url` của API vẫn tuyệt đối nhưng đúng host Next → G8 đóng.
- Workaround tạm: không (Next chỉ bỏ origin VaniShop cho link trong API — G8).
- Đã sửa: `VANI_STOREFRONT_URL` → URL tuyệt đối của mọi route `storefront.*` (Core và plugin, cả email, sitemap, chuyển hướng) dùng origin của Next, cùng đường dẫn (`Shared\Support\StorefrontOrigin`, qua `URL::formatHostUsing`, nên plugin không phải sửa). Email xác minh/đặt lại mật khẩu/xác minh email đi theo route, không cần đặt từng `VANI_CUSTOMER_*_URL`; huỷ nhận tin mặc định `<storefront>/huy-nhan-tin/{token}`. Return URL cổng: G1. Bằng chứng: `StorefrontHeadlessTest`.
- Việc của Next (không phải gap): phục vụ đủ các đường dẫn Blade mà link có thể trỏ tới. Đã đủ (2026-12-05): `/tra-cuu-don` (N4), `/yeu-thich` (wishlist vãng lai), trang plugin `/tin-tuc`, `/tin-tuc/{slug}`, `/trang/{slug}`, `/lookbook`, `/lookbook/{slug}`, `/combo`, `/uu-dai` (N5). Mọi link trong menu demo mở được trên Next.

### G37 — Thiếu dữ liệu form đổi/trả (lý do, lựa chọn đổi size/màu) và nhãn trạng thái yêu cầu

- Mức / Trạng thái / Giai đoạn: major / **Closed (Core 0.5.165, vanishop `70f51983`) — Owner chọn endpoint form riêng** / N4
- Endpoint / tính năng: `POST /orders/{order}/returns` cần `reason_code` ("mã lý do đang bật — Admin → Đổi trả → Lý do đổi trả") và `exchange_variant_id` (đổi size/màu cùng mẫu).
- Thực tế: trang đơn Blade dựng form bằng `Storefront\Application\ReturnFormPresenter`: danh mục lý do theo ngôn ngữ (`Returns::reasons()`), mỗi dòng còn trả được kèm `exchange_options[{variant_id, label, available}]` (biến thể đang bán cùng mẫu, còn hàng hay không), hạn đổi trả. API chỉ có `order.returnable{lines: id → số lượng, deadline}`:
  - Không có danh sách lý do → client không gửi được `reason_code` hợp lệ (danh mục do Admin sửa, không đoán được).
  - Dòng đơn chỉ có `variant_id`, không có sản phẩm/slug → không dựng được lựa chọn đổi hàng.
  - `returns[].status` chỉ có mã (`requested`, `approved`…); Blade dịch bằng `storefront::messages.return_statuses.*`, API không có nhãn (khác `order.status` có `{code, label}`).
  - Phụ: lý do huỷ đơn (`reason_code` enum cố định trong OpenAPI) không có nhãn; Next đang tự đặt nhãn trong `lib/vanishop/account.ts` (enum là hợp đồng nên chấp nhận được, nhưng lệch nhãn với Blade).
- Đề xuất: `GET /orders/{order}/returns/form` (cùng quyền với `GET /orders/{order}`; `me` dùng Bearer) trả đúng dữ liệu của `ReturnFormPresenter` — `data: {lines[{id, name, variant, image_url, returnable, exchange_options[{variant_id, label, available}]}], reasons[{code, label}], deadline}` hoặc `data: null` khi không còn gì trả được; thêm `returns[].status_label` (tuỳ chọn, theo ngôn ngữ request). Blade và API dùng chung presenter (AF2).
- Workaround tạm: không.
- Đã sửa: `GET /orders/{order}/returns/form` (cùng `ReturnFormPresenter` với Blade) và `returns[].status_label`. Next: `components/order/after-sale.tsx` (form đổi/trả, thẻ yêu cầu, huỷ/báo đã gửi/thêm ảnh). Nhãn lý do huỷ: từ Core 0.5.166 đơn có `cancellation_reasons[{code, label}]` (cùng danh sách trang đơn Blade); Next bỏ `CANCEL_REASONS`.

### G38 — `/orders/{order}*` chỉ nhận token đơn, OpenAPI khai cả Bearer

- Mức / Trạng thái / Giai đoạn: major / **Closed (Core 0.5.165, vanishop `70f51983`) — Owner chọn "nhận Bearer chủ đơn"** / N4
- Thực tế: xem/huỷ đơn, đổi/trả, xác nhận đã nhận, thanh toán lại chỉ kiểm `X-Vani-Order-Token` (`CustomerOrderService::authorized`), dù OpenAPI khai `security` gồm `customerBearer`. Khách đăng nhập trên thiết bị không có cookie token đơn không làm được sau bán qua API; trang đơn Blade cho phép qua phiên (`showForCustomer`).
- Đã sửa: mọi `/orders/{order}*` nhận token đơn **hoặc** khách đăng nhập là chủ đơn (Bearer / phiên cùng nguồn); khai `401`. Next: `orderApi()` gửi token đơn nếu có, không thì Bearer; trang `/don-hang/{id}` mở được bằng phiên đăng nhập, trang tài khoản dùng chung khối sau bán. Bằng chứng: `tests/contract/after-sale.test.ts` (G38), `CustomerCartCheckoutTest` (G38).

### G39 — Không thêm được cả combo vào giỏ trong một lệnh

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.169, vanishop `5f03ece8`) — Owner chọn `items[]` trên `/lines`** / N5
- Endpoint / tính năng: trang combo (plugin `vani.bundles`) — chọn phân loại từng món rồi "Thêm cả combo vào giỏ".
- Thực tế: Blade gửi `items[]` tới `POST /gio-hang` → `Carts::addLines` (cả bộ một lần: một món lỗi thì không món nào vào giỏ). Storefront API `POST /carts/{cart}/lines` chỉ nhận một `variant_id`; dù dùng chung `CartLineRequest`, phần `items` không có trên API (OpenAPI cũng không khai).
- Bằng chứng: `tests/contract/content.test.ts` (`it.fails GAP-G39`).
- Đề xuất: `POST /carts/{cart}/lines` nhận thêm `items[{variant_id, quantity}]` (tối đa như Blade) → `Carts::addLines`, lỗi theo ô `items.N.*`; hoặc endpoint riêng `POST /carts/{cart}/lines/batch`. Cùng FormRequest, cùng service với Blade (AF1, L45).
- Workaround tạm (đã bỏ): `addBundle` thêm lần lượt từng món.
- Đã sửa: `POST /carts/{cart}/lines` nhận `items[{variant_id, quantity}]` (1–10 món) → `Carts::addLines`, cùng `CartLineRequest` với Blade. Next: `lib/vanishop/cart.ts#addLines`, `addBundle` một lệnh. Bằng chứng: `tests/contract/content.test.ts` (G39), `StorefrontCartApiTest` (G39).

### G40 — Nội dung chiến dịch ưu đãi chỉ có markdown thô

- Mức / Trạng thái / Giai đoạn: minor / **Closed (vani.pricing-campaign 0.1.15, vanishop `28285650`) — Owner chọn `content_html`** / N5
- Endpoint: `GET /x/vani-pricing-campaign/campaigns` → `content`.
- Thực tế: `content` là markdown; Blade tự chuyển trong view (`Str::markdown`, bỏ HTML thô). Lookbook trả sẵn `description_html`, CMS trả `html`. Client phải tự có bộ chuyển markdown an toàn (Next chưa có — thêm thư viện cần duyệt) và có thể ra kết quả khác Blade.
- Bằng chứng: `tests/contract/content.test.ts` (`it.fails GAP-G40`).
- Đề xuất: plugin trả thêm `content_html` (cùng cách chuyển với Blade), Blade in trường đó — một nguồn (AF3). Tăng version plugin, cập nhật openapi.json + schema.
- Workaround tạm (đã bỏ): in `content` dạng chữ thường.
- Đã sửa: chiến dịch có `content_html` (dựng một lần trong `CampaignPresenter`, view Blade in trường này). Next in `content_html`; `/uu-dai` có thêm lọc trạng thái và sắp xếp như Blade. Bằng chứng: `tests/contract/content.test.ts` (G40), `PricingCampaignPluginTest`.

### G41 — Sự kiện đo lường (tracking pixels) chỉ dựng trong slot Blade

- Mức / Trạng thái / Giai đoạn: minor / **Closed (vani.tracking-pixels 1.2.0, vanishop `92baf6bf`)** / N6
- Quyết định: Owner chọn enricher + script chung (chỉ sửa plugin `vani.tracking-pixels`).
- Đã sửa: dữ liệu sự kiện qua enricher (`view_item`, `item`, `begin_checkout`, `purchase`), slot Blade đọc cùng dữ liệu; script `tracking.js` dùng chung, có `window.vaniTrackingQueue`; `GET /x/vani-tracking-pixels/config`. Next: `components/tracking/*` (cấu hình + script + thanh đồng ý trong layout; sự kiện ở trang sản phẩm, danh sách, tìm kiếm, thanh toán, đơn; `vani:cart-updated` khi thêm vào giỏ; `add_payment_info` do script bắt từ ô `payment_method`). Bằng chứng: `tests/contract/content.test.ts` (G41), `tests/e2e/tracking.spec.ts` (chạy khi cửa hàng cấu hình GA4/GTM), `TrackingPixelsTest`.
- Bối cảnh: G20 đã công bố cấu hình công khai của `vani.tracking-pixels` qua `GET /store` (mã Meta/GA4/GTM, cách hỏi đồng ý).
- Thực tế: dữ liệu sự kiện (`view_item`, `view_item_list`, `search`, `begin_checkout`, `purchase` với `event_id` khớp sự kiện server) do `Payloads` của plugin dựng trong slot Blade; script đồng ý cookie, tải mã và ánh xạ tên sự kiện Meta là script inline trong `head.blade.php`. Storefront ngoài phải viết lại cả hai → hai nguồn sự thật.
- Đề xuất: plugin trả dữ liệu sự kiện qua `StorefrontEnricher` (`extensions.vani.tracking-pixels.events` trên sản phẩm, thẻ sản phẩm/danh sách, giỏ, đơn) và tách script inline thành asset tĩnh của plugin (`tracking.js`) để Blade và storefront ngoài dùng chung.

### G42 — Dòng báo giá checkout không có ảnh và phân loại

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.173, vanishop `92dad8b2`)** / N2
- Quyết định: Owner chọn thêm vào quote (2026-12-05), khi làm lại trang thanh toán theo bố cục checkout một trang kiểu Shopify cho cả Blade và Next.
- Endpoint: `POST /checkout/{cart}/quote`
- Thực tế (Core 0.5.172): `lines[]` chỉ có `name`, `sku`, số lượng, tiền. Tóm tắt đơn kiểu Shopify cần ảnh + phân loại: Next lấy được từ giỏ, còn Blade chỉ nhận `$quote` — đưa riêng dữ liệu giỏ vào view là hai nguồn (trái AF3).
- Đã sửa: `lines[]` thêm `variant_label` và `image_url` (như dòng giỏ) từ `CheckoutPresenter` dùng chung Blade/API; `BladeApiParityTest` đối chiếu với dòng giỏ. Next: `components/checkout/checkout-form.tsx` (`OrderSummary`), `tests/contract/cart-checkout.test.ts` (G42).

### G43 — `expires_at` của `vani.coupon-code` là chuỗi hiển thị, không phải thời điểm ISO-8601

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.248 + "Chưa phát hành", 2026-12-18)** / N2
- Endpoint: `GET /x/vani-coupon-code/carts/{cart}/wallet`, `GET /x/vani-coupon-code/mine`, `GET /x/vani-coupon-code/products/{product}`
- Thực tế: `CouponPresenter` trả `expires_at` = `StoreClock::format(...)` (vd. `31/12/2026 23:59`, định dạng hiển thị của cửa hàng). Schema chỉ ghi `string|null`, không có `format`. Quy ước API (`docs/06-api/api.md`, plugin-system §10b) là thời điểm theo ISO-8601 giờ cửa hàng (`StoreClock::iso()`), như `payment.expires_at`. Client parse thành `Date` → "Invalid Date" (thấy ở tóm tắt checkout mới, 2026-12-05).
- Đề xuất: `expires_at` theo ISO-8601 (`format: date-time`), thêm `expires_label` (chuỗi hiển thị) cho view Blade và client cần câu sẵn — hoặc giữ chuỗi và đổi tên/ghi rõ trong schema. Chờ Owner duyệt.
- Workaround tạm (đã bỏ): Next in nguyên chuỗi như Blade (`// GAP-G43` ở `components/cart/voucher-wallet.tsx`, `app/tai-khoan/ma-giam-gia/page.tsx`).
- Đã sửa: `expires_at` là ISO-8601 giờ cửa hàng (`format: date-time`), thêm `expires_label` (câu để in); Blade và Next cùng in `expires_label`. Bằng chứng: `CouponCodePluginTest` (G43), `tests/contract/content.test.ts` (G43).

### G44 — `links[]` của sản phẩm trả `products`, schema bắt buộc `product_ids`

- Mức / Trạng thái / Giai đoạn: major / **Closed (Core 0.5.248 + "Chưa phát hành", 2026-12-18)** / N1
- Endpoint: `GET /products/{slug}` → `links[]`
- Mong đợi: theo `product.v1.json`, phần tử có `code`, `name`, `product_ids` (bắt buộc).
- Thực tế: `ProductViews::links()` đổi `product_ids` thành `products` (thẻ sản phẩm, bỏ sản phẩm không hiển thị) trước khi trả; response không có `product_ids`. Client viết đúng theo schema lỗi ở mọi sản phẩm có liên kết (trang sản phẩm của Next đọc `product_ids.length`). Có từ Core 0.3.46, lộ ra khi dữ liệu demo có "Phối cùng" / "Kiểu dáng tương tự".
- Bằng chứng: `/products/quan-culottes-vnq9889`; `tests/contract/catalog.test.ts` (G44); vanishop `modules/Storefront/Application/ProductViews.php:381`.
- Đề xuất sửa Core: giữ response (cùng dữ liệu Blade, không phải gọi thêm), sửa schema thành `products: product-card.v1[]` và bỏ `product_ids`; `StorefrontApiContractTest` thêm ca sản phẩm **có** liên kết (hiện không có nên không bắt được).
- Workaround tạm (đã bỏ): `lib/catalog/product-gaps.ts#linkedProducts` đọc `products`.
- Đã sửa: schema `links[]` = `{code, name, products}` (`products` là thẻ sản phẩm), bỏ `product_ids`; response không đổi. `StorefrontApiContractTest` có thêm sản phẩm có liên kết. Next đọc thẳng `product.links` theo kiểu sinh ra.

### G45 — `attributes[].value` không có trong schema; giá trị đúng/sai hiện trống trên Blade

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.248 + "Chưa phát hành", 2026-12-18)** / N1
- Endpoint: `GET /products/{slug}` → `attributes[]`
- Thực tế: response có `value` (chuỗi, `true`/`false`, hoặc danh sách chuỗi), schema chỉ ghi `code`, `name`. Client không biết kiểu và phải tự đổi `false` thành chữ. Blade in thẳng `value` nên "Có lớp lót" = `false` ra **ô trống** (`custom/theme/vani-base/views/pages/product.blade.php:148`).
- Bằng chứng: `/san-pham/quan-culottes-vnq9889` (Blade), cùng slug trên API; `tests/contract/catalog.test.ts` (G45).
- Đề xuất sửa Core: khai `value` trong schema, thêm `value_label` (chuỗi theo locale: danh sách nối sẵn, đúng/sai → "Có"/"Không") để Blade và client in cùng một câu.
- Workaround tạm (đã bỏ): `lib/catalog/product-gaps.ts#specifications`.
- Đã sửa: schema khai `value`, thêm `value_label` (theo ngôn ngữ, null khi trống); Blade và Next cùng in `value_label`, bỏ dòng null. Bằng chứng: `StorefrontProductApiTest` (G45).

### G46 — Tài liệu `quote` không nói `extra` làm đổi tổng tiền

- Mức / Trạng thái / Giai đoạn: doc-drift / **Closed (Core 0.5.248 + "Chưa phát hành", 2026-12-18)** / N2
- Endpoint: `POST /checkout/{cart}/quote`
- Thực tế: `extra["vani.loyalty"].points` trừ tiền ngay ở quote, nhưng `docs/06-api/api.md` §3 chỉ kể `shipping_method`, `shipping_address`, còn OpenAPI chỉ ghi "Tính tổng". Client không gửi `extra` khi quote sẽ hiện tổng cũ rồi nhận `409 checkout.totals_changed` lúc đặt (Next từng thiếu).
- Đề xuất sửa Core: ghi rõ ở hai nơi rằng `extra` ảnh hưởng tổng và phải quote lại khi trường của plugin đổi. Có thể thêm cờ `affects_total` cho `extra_fields[]` để client chỉ quote lại khi cần.
- Next: đã gửi `extra` khi quote (chờ 400 ms sau khi ngừng gõ) — không còn workaround.
- Đã sửa: `docs/06-api/api.md` §3 và OpenAPI (`quote`, `CheckoutInput.extra`) ghi rõ phải gửi cùng `extra` khi tính tổng và khi đặt. Không thêm cờ `affects_total`.

### G47 — Dữ liệu plugin trong `extensions` không có schema máy đọc được

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.248 + "Chưa phát hành", 2026-12-18)** / N1
- Endpoint: `extensions.<plugin id>` của `GET /store`, `/products/{slug}`, `/categories/{slug}`, `/brands/{slug}`, `/collections/{slug}`
- Thực tế: schema Core ghi `additionalProperties: true` và chỉ sang tài liệu plugin; `openapi.json` của `vani.loyalty` không khai `estimated_points`, `vani.store-contents` không có `openapi.json` (thanh thông báo, banner, `promo_box`). Next phải tự viết kiểu, nên thay đổi ở đây không làm `tsc` hay test hợp đồng báo đỏ như các trường khác.
- Đề xuất sửa Core: như khối trang chủ (G15) — plugin công bố schema `extension.<resource>` trong `openapi.json`, test hợp đồng kiểm enricher theo schema đó.
- Đã sửa: plugin có enricher khai `components.schemas["extension.<resource>"]` trong `openapi.json`; `StorefrontEnricherContract` đối chiếu dữ liệu ở chế độ đóng, arch test bắt plugin thiếu schema. Bảy plugin đã công bố: `vani.loyalty`, `vani.preorder`, `vani.scarcity-signals`, `vani.size-chart`, `vani.einvoice`, `vani.tracking-pixels`, `vani.store-contents`. Next: kiểu ở `lib/vanishop/extensions.ts`, `Contract` kiểm `extensions` của mọi response. Bằng chứng: `tests/unit/contract.test.ts` (G47), `tests/contract/content.test.ts` (G47).

### G48 — `market.options[]` không cho biết nước nào dùng địa chỉ quốc tế và ô nào bắt buộc

- Mức / Trạng thái / Giai đoạn: major / **Closed (Core 0.5.248 + "Chưa phát hành", 2026-12-24)** / N2
- Endpoint: `GET /store` → `market.options[]`
- Thực tế: mỗi lựa chọn chỉ có nước, tên và tiền tệ. Blade lấy thêm `international`, `region_required`, `postal_code_required` từ `modules/Storefront/Application/AddressOptions.php` (`Countries::requiresRegion`, `requiresPostalCode`), API không có. Client không biết khi nào hiện ô tỉnh/phường, khi nào hiện thành phố/bang/mã bưu chính, và ô nào cần đánh dấu bắt buộc.
- Đề xuất sửa Core: thêm ba trường đó vào mỗi phần tử `market.options[]`, cùng nguồn `AddressOptions` với Blade.
- Workaround tạm (đã bỏ): Next coi mọi nước khác `VN` là quốc tế.
- Đã sửa: ba trường đó có trong `market.options[]`, cùng nguồn `Countries::addressFormat()` với form Blade. Next: checkout và sổ địa chỉ chọn bộ ô, đánh dấu ô bắt buộc theo đó. Bằng chứng: `StorefrontMarketTest` (G48), `tests/contract/market.test.ts` (G48).

### G49 — SKU chưa có giá ở thị trường đang xem trả về `out_of_stock`

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.248 + "Chưa phát hành", 2026-12-24)** / N1
- Endpoint: `GET /products/{slug}` với `X-Vani-Market` → `variants[].availability`
- Thực tế: SKU còn hàng nhưng chưa có giá ở thị trường đó trả `price: null`, `availability: "out_of_stock"`. Client dễ báo "Hết hàng" và mời đăng ký báo có hàng; gửi đăng ký thì nhận `422` `already_in_stock`. Đọc code thì slot Blade của `vani.back-in-stock` cũng chỉ xét `availability === 'out_of_stock'` nên có cùng lỗi (chưa thử trên Blade).
- Đề xuất sửa Core: thêm giá trị `availability` riêng (vd. `not_in_market`, cùng tên với dòng giỏ), hoặc một cờ riêng; Blade dùng chung.
- Workaround tạm (đã bỏ): suy ra từ `price` null.
- Đã sửa: `variants[].availability` và `inventory.availability_status` thêm `not_in_market`, chỉ khi xem bằng tiền tệ khác tiền tệ cửa hàng (cùng quy tắc với dòng giỏ; SKU thiếu giá ở tiền tệ cửa hàng vẫn là `out_of_stock`). Blade ghi "Chưa bán ở nơi giao đang chọn" và không mời đăng ký báo có hàng. Bằng chứng: `StorefrontMarketTest`, `BackInStockTest` (G49), `tests/contract/market.test.ts` (G49).

### G50 — Xem sản phẩm, mở ví voucher làm khách bị 429 khi huỷ đơn hoặc thanh toán lại

- Mức / Trạng thái / Giai đoạn: major / **Closed (Core 0.5.248 + "Chưa phát hành", 2026-12-24)** / N4
- Endpoint: `POST /orders/{order}/cancel`, `/received`, `/payment/retry`, `/returns/{return}/cancel|photos|shipped`, `POST /me/orders/{order}/cancel` (đều `throttle:10,1`)
- Kịch bản: khách xem 10 trang sản phẩm trong một phút rồi bấm huỷ đơn.
- Mong đợi: hạn mức 10 lần/phút tính riêng cho thao tác đó.
- Thực tế: `429 http.429`. Với `throttle:N,1` không đặt tên, khoá đếm của Laravel là `sha1(domain|ip)`, không gồm route (`ThrottleRequests::resolveRequestSignature`). Mọi route dùng dạng này chung một bộ đếm, trong đó có `POST /products/views` (120), ví voucher (60), `vani.wishlist` (60). Khách dùng chung IP (NAT nhà mạng, hoặc BFF chưa chuyển IP khách) cộng dồn vào nhau. Các route Blade `order.pay`, `order.received` cũng dùng `throttle:10,1`.
- Bằng chứng: gọi huỷ đơn ngay sau khi xoá bộ đếm → `422` (còn 9/10); sau 10 lần `POST /products/views` → `429`. Test: `tests/contract/after-sale.test.ts` (G50); `tests/e2e/checkout.spec.ts` từng gặp lỗi này khi chạy cả bộ. `modules/Storefront/Http/routes/storefront-api.php:35,75-82,91`, `storefront-web.php:68-71`.
- Đề xuất sửa Core: dùng limiter có tên như `vani-checkout` (hoặc tham số tiền tố của throttle: `throttle:10,1,order-cancel`), gồm cả route của plugin; thêm arch test cấm `throttle:<số>,<số>` không tiền tố ở route storefront.
- Workaround: không có.
- Đã sửa: route công khai của Core, `vani.coupon-code`, `vani.wishlist` và báo cáo CSP có tiền tố throttle riêng, số lần cho phép không đổi; arch test cấm throttle số thiếu tiền tố ở route công khai. Bằng chứng: `StorefrontRateLimitTest`, `StorefrontApiFirstTest` (G50), `tests/contract/after-sale.test.ts` (G50).

### G51 — Thẻ sản phẩm không phân biệt "chưa bán ở thị trường này" với "hết hàng"

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.248 + "Chưa phát hành", 2026-12-24)** / N1
- Endpoint: mọi nơi trả `product-card.v1` (`GET /products`, khối trang chủ, `links[].products`…) với `X-Vani-Market`
- Thực tế: sản phẩm còn hàng nhưng chưa có giá ở thị trường đang xem trả `price: null`, `in_stock: false` (`ProductViews::cards()` chỉ tính tồn cho SKU có giá). Blade (`partials/product-card`) và Next đều ghi "Hết hàng", trong khi trang chi tiết ghi "Chưa bán ở nơi giao đang chọn" (G49).
- Đề xuất sửa Core: thẻ thêm `availability_status`, cùng giá trị và quy tắc với `inventory.availability_status` của trang chi tiết; Blade đổi nhãn theo đó.
- Đã sửa: thẻ có `availability_status` (`in_stock`, `out_of_stock`, `not_in_market`, null). Không có `low_stock` như trang chi tiết, vì ngưỡng tính theo từng sản phẩm. Blade và Next ghi "Chưa bán ở nơi giao đang chọn". Bằng chứng: `StorefrontMarketTest` (G51), `tests/contract/market.test.ts` (G51).

### G52 — Cài đặt thanh tiến độ miễn phí giao không có trên API

- Mức / Trạng thái / Giai đoạn: minor / **Closed (Core 0.5.248 + "Chưa phát hành", 2026-12-24)** / N2
- Endpoint: `GET /store` → `plugins["vani.promotion-rules"]` (đang là `{}`)
- Thực tế: slot Blade của plugin dùng `progress_enabled`, `progress_on_cart`, `progress_on_checkout`, `progress_color` và câu chữ riêng theo ngôn ngữ do Admin đặt. API chỉ có `promotion_hints` và `shipping_discount` của Core, nên storefront ngoài không biết Admin đã tắt thanh này hay đổi câu chữ.
- Đề xuất: plugin công bố kết quả của `FreeShippingProgress::forPresented()` qua enricher `cart` (`extensions["vani.promotion-rules"].free_shipping_progress`, null khi tắt). Báo giá chưa có enricher, nên cần thêm resource `quote` hoặc chỉ làm ở giỏ.
- Đã sửa: enricher `cart` (lệnh xem giỏ) và resource mới `quote` có `extensions["vani.promotion-rules"].free_shipping_progress{remaining, percent, achieved, message, color}`, theo công tắc và câu chữ Admin; slot Blade in cùng dữ liệu. Next: `components/order/free-shipping-progress.tsx`; `promotion_hints` chỉ còn hiện gợi ý giảm tiền hàng. Bằng chứng: `PromotionRulesPluginTest` (G52), `tests/contract/cart-checkout.test.ts` (G52).

### G53 — Nội dung của `vani.cms` và `vani.lookbook` không cho biết ngôn ngữ đã dịch và slug từng ngôn ngữ

- Mức / Trạng thái / Giai đoạn: minor / **Closed ("Chưa phát hành", 2026-12-24)** / N6
- Endpoint: `GET /x/vani-cms/posts/{slug}`, `/categories`, `/pages/{slug}`, `GET /x/vani-lookbook/lookbooks/{slug}`
- Kỳ vọng: có `slugs` và `locales` như sản phẩm, danh mục, bộ sưu tập. Blade khai báo hreflang và `noindex` từ `slugIn()` và `translatedLocales()`.
- Thực tế: response chỉ có `slug`, `url` của ngôn ngữ đang xem. Next không biết bản tiếng Anh đã dịch hay đang hiện bản tiếng Việt, cũng không biết slug ở ngôn ngữ kia. Mở slug tiếng Anh với `X-Vani-Locale: vi` trả 404.
- Đề xuất: thêm `slugs` (ngôn ngữ → slug) và `locales` vào bài viết, chuyên mục, trang nội dung và chi tiết lookbook, lấy từ hai hàm trên. Chỉ thêm trường, không phá hợp đồng v1.
- Đã sửa: bài viết, chuyên mục, trang nội dung và chi tiết lookbook có `slugs`, `locales`. Lookbook có một slug cho mọi ngôn ngữ nên `slugs` lặp lại slug đó. Next: bốn loại trang dùng chung `slugAlternates()` với sản phẩm; nút đổi ngôn ngữ về đúng trang; slug gốc của chuyên mục mở ở `/en` thì chuyển hướng về slug tiếng Anh. Bằng chứng: `CmsTranslationsTest`, `LookbookTest` (G53), `tests/contract/locale.test.ts` (G53), `tests/e2e/locale.spec.ts` (G53, chạy với nội dung chưa dịch và đã dịch).

## Đợt đồng bộ 2026-12-18 (Core 0.5.199 → 0.5.248 + "Chưa phát hành", vanishop `4423d302`)

Đã theo trong Next: token Sanctum (ADR-057), `email` trong link đặt lại mật khẩu / xác minh email, bỏ `meta.dropped_vouchers`, `GET /collections`, `responsive_image`, `label_image_url`, `extra_fields[].min`, plugin `vani.loyalty`. Rà mọi GET công khai của Core và plugin nội dung: ngoài G44, G45 không còn trường ngoài schema (G43–G47 đã sửa ở Core cùng ngày, đã đồng bộ lại).

`image_mobile_url` của menu chưa dùng vì menu Next không hiện ảnh. G7 đã xác minh xong cùng ngày.

## Đợt đồng bộ 2026-12-24 (Core 0.5.248 + "Chưa phát hành", vanishop `ae045360` → `f2483cd2`)

Đã theo trong Next: nhiều thị trường (ADR-061: "Giao đến" với cookie `vani_ship_to` và header `X-Vani-Market`, giá theo tiền tệ, `symbol_first`, `PUT /carts/{cart}/market`, `not_in_market`, địa chỉ quốc tế, ghi chú thuế nhập khẩu), set nhiều món (`components`, ADR-059), mega-menu (`display`, `banners`), tiêu đề cột chân trang (`meta.title`), plugin `vani.back-in-stock` (form ở trang sản phẩm, `/tai-khoan/bao-co-hang`, `/huy-bao-co-hang`), `consent_cookie` của `vani.tracking-pixels`.

Gap mới: G48, G49, G50 (đã sửa ở Core cùng ngày, đã đồng bộ lại). Kiểm trên một bản sao của vanishop `ae045360` có thêm thị trường Mỹ (USD). Chưa kiểm được đặt đơn quốc tế tới cùng: chưa có cổng thanh toán nhận USD (ADR-061), nên chỉ kiểm tới bước báo giá.

Mọi trang đọc cookie "Giao đến" nên render theo request; cache dữ liệu API vẫn dùng như trước.

### Rà soát tiếp 2026-12-24

- Next, đã sửa: ngày giờ in theo giờ cửa hàng thay vì múi giờ máy chủ; `recent_on_cart` ở trang giỏ; `promotion_hints` ở giỏ và thanh toán.
- Đã rà: mọi URL tiếng Việt của Blade có trong Next (link huỷ nhận tin dùng `/huy-nhan-tin/{token}`); 76 trang không có link hỏng hay lỗi console. Thêm test cho `/robots`, `/sitemap`, `/payments/{gateway}/return`.
- Next không gọi `GET /payments/{payment}` và `POST /me/orders/{order}/cancel`: trang đơn đọc `order.payment`, huỷ đơn qua `/orders/{order}/cancel` (G38).
- G51, G52 đã sửa ở Core cùng ngày.

### N6: trang `/en` (2026-12-24, vanishop `6b174b20`)

- Kiểm trên bản sao của vanishop bật `vi,en`, thêm bản dịch thử cho hai sản phẩm, một danh mục, một bộ sưu tập, một bài viết: 79 đường dẫn `/en` không có link hỏng, không có link rời `/en`, không còn chữ giao diện tiếng Việt.
- Nội dung chưa dịch hiện bản tiếng Việt kèm `noindex` như Blade. Mục menu nhập tay (`/lookbook`) API trả nguyên, Next tự thêm `/en`.
- Gap mới: G53 (đã sửa ở Core cùng ngày, đã đồng bộ lại).

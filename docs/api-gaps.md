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

- Mức / Trạng thái / Giai đoạn: blocker / Open / N2
- Endpoint / tính năng: `POST /checkout/{cart}/orders` → `payment.action.type = redirect`
- Thực tế: `PaymentData::$returnUrl` = `route('…payments return', gateway)` (`modules/Payment/Application/PaymentRecords.php:105`), khách trở về trang Blade.
- Đề xuất: nhận `return_url` trong body đặt hàng hoặc thanh toán lại, kiểm theo allowlist origin trong cấu hình; hoặc thêm cấu hình URL storefront ngoài.

### G2 — Hook-slot Blade chưa chắc có dữ liệu tương đương trên API

- Mức / Trạng thái / Giai đoạn: major / Open (cần xác minh) / N1
- Kiểm: với từng slot trong `modules/Storefront/hooks.php` mà có plugin đang dùng, xem đã có `extensions.<plugin>` trên resource tương ứng chưa.

### G3 — Trang tài khoản do plugin thêm và huỷ đăng ký nhận tin chỉ có trên Blade

- Mức / Trạng thái / Giai đoạn: major / Open (cần xác minh) / N3
- Bằng chứng: `modules/Extension/Application/Storefront/AccountPageRegistry.php`; route web `account.unsubscribe`.

### G4 — Chưa có tín hiệu làm mới cache cho storefront ngoài

- Mức / Trạng thái / Giai đoạn: major / Open / N6

### G5 — Thiếu dữ liệu sitemap và chuyển hướng slug cho headless

- Mức / Trạng thái / Giai đoạn: minor / Open / N6

### G6 — `docs/06-api/api.md` lệch so với route thật

- Mức / Trạng thái / Giai đoạn: doc-drift / Open / N0
- Các mục không có route hay OpenAPI: `/catalog/products/{slug}/store-availability`, `/search?filter[...]`, `/me/returns`, `/me/loyalty`.

### G7 — Link trong email đơn hàng và thông báo

- Mức / Trạng thái / Giai đoạn: cần xác minh / Open / N3

### G8 — Link trong response là URL tuyệt đối theo host của VaniShop

- Mức / Trạng thái / Giai đoạn: minor / Open / N0
- Endpoint: `GET /menus/{location}` (`url`), có thể cả `search/suggestions`, `pages/home`, `store.theme.settings.*_url`
- Thực tế: `"url": "http://vanishop.test/danh-muc/nu"`. Client headless chạy ở origin khác phải tự bỏ host.
- Bằng chứng: `tests/contract/shell.test.ts` (`it.fails GAP-G8`)
- Đề xuất: link nội bộ trả dạng đường dẫn (`/danh-muc/nu`), hoặc thêm `path` bên cạnh `url`.
- Workaround tạm: `lib/vanishop/links.ts#toStorefrontHref` bỏ origin của VaniShop. Đây là trình bày, không phải logic nghiệp vụ.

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

- Mức / Trạng thái / Giai đoạn: minor / Open / N0
- Thực tế: schema chỉ ghi `settings: { type: object }`. Khoá đầu/chân trang (`header.announcement`, `footer.contact_phone`, `footer.payment_methods`…) phải đoán theo `theme.json` của vani-base.
- Đề xuất: mô tả `settings` trong `store.v1.json` theo khai báo `settings` của theme (hoặc thêm endpoint trả schema settings của theme đang hoạt động).
- Workaround tạm: `lib/vanishop/store.ts#themeSettings` (`// GAP-G10`).

### G11 — Lỗi 404 route lộ câu tiếng Anh của framework

- Mức / Trạng thái / Giai đoạn: minor / Open / N0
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

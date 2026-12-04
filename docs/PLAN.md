# vanishop-nextjs — Kế hoạch storefront Next.js và kiểm thử Storefront API

> Ngày lập: 2026-12-04 · Trạng thái: **Đã duyệt** (D1 → [ADR-054](../../vanishop/docs/19-adr/ADR-054-headless-contract-client.md), 2026-12-04) · N0 xong 2026-12-04
> Đối tượng: VaniShop Core 0.5.150, Storefront API `/api/storefront/v1` (OpenAPI `vanishop/docs/api/openapi/storefront-v1.json`) cùng 7 plugin có `openapi.json`.

## 1. Mục tiêu

1. **Storefront headless chạy thật**: Next.js (App Router) chỉ dùng Storefront API v1 và API của plugin, **không** đọc DB, **không** gọi route Blade hay `/_vani/*`.
2. **Client kiểm chứng hợp đồng**: mọi màn hình đều là một ca kiểm thử cho ADR-044 ("Có trên Blade thì có trên API"). Phần API còn thiếu, lệch hoặc khó dùng được ghi vào [`api-gaps.md`](api-gaps.md) và chuyển thành đề xuất sửa Core trong `vanishop`.

Ngoài phạm vi: thay thế storefront Blade, Admin API, app mobile hay Zalo.

## 2. Việc Owner cần quyết trước khi bắt đầu

| #   | Quyết định                                                                                                            | Đề xuất                                                                                                                                                                                                                                               |
| --- | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | ADR-044 §8 ghi "không làm app/headless mẫu", và phần Alternatives đã loại phương án "chuyển storefront sang Next.js". | Viết ADR mới (hoặc bổ sung ADR-044) trong `vanishop`: `vanishop-nextjs` là **client kiểm chứng hợp đồng**, không thay Blade, và Core không phụ thuộc vào nó.                                                                                          |
| D2  | Scheme URL                                                                                                            | Dùng **giống Blade** (`/san-pham/{slug}`, `/danh-muc/{slug}`, `/thuong-hieu/…`, `/gio-hang`, `/thanh-toan`, `/tai-khoan/…`; `/en/...` theo ADR-038). Các trường `url` mà API trả về (menu, gợi ý tìm kiếm, link) dùng được ngay, không phải dịch lại. |
| D3  | Nơi chạy test với API thật                                                                                            | Dùng VaniShop của máy dev (Herd, `http://vanishop.test`, dữ liệu demo). CI hiện chỉ chạy typecheck và test đơn vị; test hợp đồng trên CI chờ có môi trường VaniShop dùng chung.                                                                       |

## 3. Kiến trúc

```text
Trình duyệt ──► Next.js (RSC + Route Handlers / Server Actions = BFF)
                   │  cookie httpOnly: vs_customer (Bearer), vs_cart (id + X-Vani-Cart-Token), vs_order_tokens
                   ▼
              VaniShop  /api/storefront/v1  +  /x/<plugin>/…
```

- **Mô hình BFF**: trình duyệt không gọi thẳng Laravel, vì vậy không cần CORS, và Bearer hay cart token không lộ ra script trên trang. Đây cũng là lý do ADR-044 loại phương án "theme tự giữ token". Next.js chuyển tiếp `X-Vani-Locale`, `X-Vani-Source: web`, `Idempotency-Key` và `X-Correlation-Id`.
- **Kiểu dữ liệu sinh từ OpenAPI**: dùng `openapi-typescript` và `openapi-fetch` (`lib/vanishop/client.ts`). Phía request có trong spec từ Core 0.5.151 (G9). Script `npm run api:sync` chép `storefront-v1.json`, `docs/api/schemas/**` và `custom/plugin/*/openapi.json` từ `../vanishop`. Khi spec đổi, `tsc` báo đỏ.
- **Kiểm schema lúc chạy** (dev/test): BFF kiểm mọi response bằng Ajv theo `docs/api/schemas/storefront/*`. Response lệch schema sẽ log lỗi, và chạy test thì fail.
- **Cache**: các trang catalog dùng `fetch` với `revalidate` cùng tag (`product:{slug}`, `category:{slug}`…) và giữ `ETag`/`If-None-Match`. Giỏ hàng, checkout và `me/*` dùng `no-store`.
- **Lỗi**: một lớp ánh xạ `error.code` (`cart.insufficient_stock`, `checkout.totals_changed`…) sang UI. Không dựa vào `message` để rẽ nhánh logic.
- **Không có logic nghiệp vụ ở client** (R10): giá, tồn kho, khuyến mãi, phí ship đều lấy từ API. Client chỉ định dạng theo `store.currency`.
- Stack: Next.js 16, TypeScript strict, Tailwind 4, Vitest, Playwright (từ N2), npm. Giao diện khởi đầu từ Next.js Commerce (MIT, xem `NOTICE.md`).
- Clean-room: không chép code hay giao diện từ BeikeShop, VaniCommerce hay storefront thương mại khác.

## 4. Các giai đoạn

Mỗi giai đoạn chỉ xong khi đủ ba điều: (a) màn hình chạy với API thật, (b) test hợp đồng và E2E của giai đoạn đều xanh, (c) phần thiếu đã được ghi vào `api-gaps.md`, kể cả khi không thiếu gì ("0 gap").

| GĐ                     | Phạm vi                                                                                                                                                                                                   | Endpoint chính                                                                                                                                 | Điểm cần soi kỹ                                                                                                                                                                                                                                  |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **N0** Khung           | Dựng repo Next.js từ template, `api:sync`, client có kiểu, Ajv, lớp lỗi, CI, vỏ trang (header/menu/footer). Cookie BFF chuyển sang N2 (chưa cần khi chưa có giỏ)                                          | —                                                                                                                                              | **Xong**: `npm run test:contract` xanh (vỏ cửa hàng, menu, trang chủ); gap G8–G13                                                                                                                                                                |
| **N1** Vỏ + catalog    | Header/footer, menu, trang chủ dạng khối, danh mục, PLP có facet, bộ sưu tập, thương hiệu, PDP (variant màu/size, ảnh, breadcrumb, JSON-LD), gợi ý tìm kiếm, tìm kiếm, sản phẩm đã xem                    | `store`, `menus/{location}`, `pages/home`, `categories*`, `collections/{slug}`, `brands*`, `products*`, `products/views`, `search/suggestions` | Khối trang chủ (cả khối của plugin) có đủ dữ liệu để dựng **mà không cần HTML Blade** không; `extensions.<plugin>` trên PDP có thay được các hook-slot Blade không (size chart, scarcity, preorder, video…); `price_hidden`; ETag/304; `vi`/`en` |
| **N2** Giỏ + checkout  | Giỏ vãng lai và đăng nhập, chọn dòng, mua ngay, giỏ mini, voucher, quote, địa chỉ tỉnh/phường, đặt hàng, thanh toán (`action` none/redirect/qr/instructions), trang kết quả                               | `carts*`, `checkout/{cart}/quote                                                                                                               | orders`, `address/*`, `payments/{id}`, plugin CouponCode (`wallet`)                                                                                                                                                                              | Gửi lại `Idempotency-Key` → cùng response; `expected_total` lệch → 409; `dropped_vouchers`; **return URL của cổng thanh toán** (xem G1) |
| **N3** Tài khoản       | Đăng ký kèm xác minh email/OTP, đăng nhập (email, OTP SĐT, social), quên/đặt lại mật khẩu, hồ sơ, đổi mật khẩu, địa chỉ, đồng ý nhận tin, đơn của tôi, xuất dữ liệu, xoá tài khoản, gộp giỏ khi đăng nhập | `auth/*`, `me*`, plugin PhoneOtpLogin                                                                                                          | Link trong email trỏ về Next (`verify_url`/`reset_url` đã cấu hình được); callback của social login; trang tài khoản do plugin thêm (`accountPage()`) có API tương ứng không                                                                     |
| **N4** Sau bán         | Tra cứu đơn, chi tiết đơn bằng order token, huỷ, xác nhận đã nhận, thanh toán lại, đổi/trả (multipart, ảnh, huỷ, báo đã gửi)                                                                              | `orders/*`, `me/orders/*`                                                                                                                      | Upload multipart qua BFF; link ảnh có chữ ký hết hạn sau 30 phút                                                                                                                                                                                 |
| **N5** Plugin nội dung | CMS (trang, bài viết), Lookbook, Bundles, PricingCampaign, Wishlist (khách vãng lai và đã đăng nhập, gộp danh sách)                                                                                       | `/x/vani-*/…`                                                                                                                                  | OpenAPI của plugin có khớp response thật không; plugin nào có UI trên Blade mà chưa có API                                                                                                                                                       |
| **N6** SEO, vận hành   | `/en` kèm hreflang, metadata/OG từ SEO của API, sitemap, robots, chuyển hướng khi slug đổi, trang 404/410, tracking pixel, đo hiệu năng (ADR-052)                                                         | —                                                                                                                                              | Dữ liệu cho sitemap; tín hiệu làm mới cache khi admin sửa (xem G4, G5)                                                                                                                                                                           |

## 5. Kiểm thử: các lớp và cách phát hiện thiếu sót

| Lớp                    | Công cụ                                                        | Phát hiện được                                                                                                                               |
| ---------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| L1 Kiểu tĩnh           | `openapi-typescript` + `tsc`                                   | Spec đổi làm vỡ client; spec thiếu field mà UI cần (phải ép kiểu `any` thì ghi thành gap)                                                    |
| L2 Schema lúc chạy     | Ajv trong BFF và trong test                                    | Response thật lệch OpenAPI hoặc schema                                                                                                       |
| L3 Kịch bản API        | Vitest gọi `vanishop` thật (không qua UI)                      | Luồng nhiều bước: giỏ → quote → đặt hàng → idempotency → huỷ → đổi trả; mã lỗi; rate limit; 304; locale; `price_hidden`                      |
| L4 E2E                 | Playwright                                                     | Luồng người dùng từ đầu đến cuối, có thanh toán giả lập                                                                                      |
| L5 So sánh với Blade   | Playwright mở cùng sản phẩm/giỏ trên Blade và trên Next        | Giá, tồn kho, tổng tiền, thông báo lỗi khác nhau giữa hai kênh, tức là có luật nằm ở controller chứ không ở use-case (đúng điều ADR-044 cấm) |
| L6 Đối chiếu tính năng | Bảng route Blade ↔ endpoint ↔ màn hình Next (`docs/parity.md`) | Có trên Blade mà không có trên API                                                                                                           |

## 6. Quy trình phản hồi gap cho VaniShop

1. **Ghi nhận** trong `docs/api-gaps.md`, mỗi gap một mục: ID (`G#`), endpoint hoặc tính năng, kịch bản, kết quả mong đợi, kết quả thực tế, bằng chứng (tên test, response), mức độ (**blocker** / **major** / **minor** / **doc-drift**), đề xuất sửa.
2. **Không vòng qua.** Next.js không tự tính bù, không đọc DB, không gọi route Blade. Nếu buộc phải tạm chặn trên UI thì đánh dấu `// GAP-G#` để gỡ sau.
3. **Đề xuất cho Core**: Owner duyệt rồi làm trong `vanishop` theo `.ai/workflows/contract-changes.md`: tăng version Core, ghi `CHANGELOG-extension`, cập nhật OpenAPI và schema, `storefront-api.snapshot`, `StorefrontApiContractTest`, và sửa `docs/06-api/api.md` trong cùng commit.
4. **Đóng vòng**: chạy `npm run api:sync`, gỡ `GAP-G#`, thêm test L3 cho gap đó để không tái phát, rồi đánh dấu **Closed (Core x.y.z)**.
5. Sau mỗi giai đoạn, tổng hợp các gap mở thành một danh sách cho Owner chọn thứ tự xử lý.

## 7. Gap đã thấy khi khảo sát (chưa kiểm bằng test)

Chi tiết và trạng thái theo dõi trong [`api-gaps.md`](api-gaps.md).

| ID  | Mức          | Nội dung                                                                                                                                                                                                                                                             |
| --- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1  | blocker (N2) | Return URL của cổng thanh toán cố định về route Laravel `/payments/{gateway}/return` (`modules/Payment/Application/PaymentRecords.php:105`). Client headless không nhận được khách quay về từ cổng. Cần `return_url` lấy từ allowlist, hoặc cấu hình URL storefront. |
| G2  | major (N1)   | Hook-slot của Blade trả HTML. Cần kiểm xem mỗi slot (PDP, giỏ, checkout, tài khoản) đã có dữ liệu tương đương trong `extensions.<plugin>` (`StorefrontEnricher`) chưa.                                                                                               |
| G3  | major (N3)   | Trang tài khoản do plugin thêm (`AccountPageRegistry`) và link huỷ đăng ký nhận tin (`account.unsubscribe`) mới chỉ có trên Blade. Chưa thấy endpoint API tương ứng.                                                                                                 |
| G4  | major (N6)   | Chưa có tín hiệu báo storefront ngoài làm mới cache khi catalog đổi ("Purge CDN theo event: Designed"). Next.js cần webhook hoặc revalidate theo tag.                                                                                                                |
| G5  | minor (N6)   | Sitemap là ngoại lệ chỉ dành cho Blade. Headless cần danh sách URL kèm `lastmod`, và cách tra slug cũ để chuyển hướng 301.                                                                                                                                           |
| G6  | doc-drift    | `docs/06-api/api.md` liệt kê `/catalog/products/{slug}/store-availability`, `/search?filter[...]`, `/me/returns`, `/me/loyalty` (plugin `vani.loyalty` không tồn tại), nhưng route và OpenAPI không có các mục này.                                                  |
| G7  | cần xác minh | Link trong email đơn hàng và thông báo (ngoài `verify_url`/`reset_url` đã cấu hình được) có trỏ về Blade không.                                                                                                                                                      |

## 8. Ước lượng thứ tự

N0 → N1 → N2 (gặp G1 thì dừng lại cho Owner quyết) → N3 → N4 → N5 → N6. N1 và N2 cho ra nhiều gap nhất. Nên rà gap sau mỗi giai đoạn, không dồn đến cuối.

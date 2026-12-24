# vanishop-nextjs

Storefront Next.js cho VaniShop. Repo này chỉ gọi **Storefront API v1** (`/api/storefront/v1`) và API của plugin (`/x/<plugin>/…`). Đồng thời nó là **client kiểm chứng hợp đồng** của API đó ([ADR-054](../vanishop/docs/19-adr/ADR-054-headless-contract-client.md)).

- Kế hoạch: [docs/PLAN.md](docs/PLAN.md) · Sổ gap gửi VaniShop: [docs/api-gaps.md](docs/api-gaps.md)
- Mã nguồn bên thứ ba: [NOTICE.md](NOTICE.md)

## Chạy

```bash
cp .env.example .env.local      # VANISHOP_URL=http://vanishop.test (Herd)
npm install
npm run dev                     # http://localhost:3000
```

Triển khai: BFF gọi VaniShop thay trình duyệt và chuyển IP/trình duyệt của khách qua `X-Forwarded-For`, `User-Agent`. Thêm IP máy chủ Next vào `VANI_TRUSTED_PROXIES` của VaniShop, nếu không mọi khách dùng chung hạn mức rate limit (giỏ, checkout) và lượt xem bị gộp. Next phải đứng sau proxy đặt `X-Forwarded-For` đáng tin.

Link trong email tài khoản phải trỏ về Next: đặt ở VaniShop `VANI_CUSTOMER_VERIFY_URL=<storefront>/tai-khoan/dang-ky/xac-minh/{token}`, `VANI_CUSTOMER_RESET_URL=<storefront>/tai-khoan/dat-lai-mat-khau/{token}?email={email}`, `VANI_CUSTOMER_VERIFY_EMAIL_URL=<storefront>/tai-khoan/xac-minh-email/{token}?email={email}`.

## Lệnh

| Lệnh                    | Việc                                                                                                                                                           |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run api:sync`      | Chép OpenAPI + JSON Schema từ `../vanishop` (đặt `VANISHOP_REPO` nếu repo ở chỗ khác) vào `api/`, ghi `api/SOURCE.json`, sinh kiểu ở `lib/vanishop/generated/` |
| `npm run typecheck`     | L1: kiểu sinh từ spec                                                                                                                                          |
| `npm test`              | Test đơn vị                                                                                                                                                    |
| `npm run test:contract` | L2/L3: gọi VaniShop thật, kiểm response theo schema ở chế độ `strict`                                                                                          |
| `npm run build`         | Build production (cần VaniShop đang chạy)                                                                                                                      |
| `npm run test:e2e`      | L4: Playwright (Chromium) trên bản build, gọi VaniShop thật. Lần đầu: `npx playwright install chromium`. Bước đặt hàng chạy khi `VANISHOP_CONTRACT_WRITE=1`    |

## Quy tắc

- BFF: trình duyệt không gọi thẳng VaniShop. Token khách và token giỏ nằm trong cookie httpOnly của Next.
- Không có logic nghiệp vụ: giá, tồn kho, khuyến mãi và phí giao đều lấy từ API.
- **Không vòng qua gap.** Khi API thiếu, ghi vào `docs/api-gaps.md`, đánh dấu `GAP-G#` trong code và test (`it.fails`), rồi đề xuất sửa Core.
- Không sửa tay `api/` hay `lib/vanishop/generated/`; chạy `npm run api:sync`.

Đăng nhập mạng xã hội: thêm origin của Next vào `VANI_AUTH_REDIRECT_URIS` của VaniShop (callback `<storefront>/tai-khoan/dang-nhap/mxh/{provider}`). Link huỷ nhận tin trong email: `VANI_CUSTOMER_UNSUBSCRIBE_URL=<storefront>/huy-nhan-tin/{token}`.

### Kết nối Storefront API

- Dùng origin HTTPS cho `VANISHOP_URL` trên production. Các request API giữ nguyên đích cấu hình và từ chối redirect.
- Tạo khóa với `openssl rand -hex 32`, thêm tại VaniShop **Cài đặt → Giao diện**, rồi cấp cùng giá trị cho `VANISHOP_STOREFRONT_KEY` ở secret manager phía Next.js. Khi xoay, thêm khóa mới, deploy Next.js, xác nhận thời điểm dùng của khóa mới trong Admin rồi thu hồi khóa cũ.
- Chỉ bật `VANISHOP_TRUSTED_CLIENT_IP_HEADER` khi ingress ghi đè header bằng đúng một IP đã xác minh và origin Next.js chỉ nhận lưu lượng từ ingress. Next.js gửi IP đó tới Laravel. Laravel cần IP/CIDR của proxy trong `VANI_TRUSTED_PROXIES`. Beacon gửi định danh trình duyệt qua proxy chuyên dụng được khai báo thêm trong `VANI_STOREFRONT_VIEWER_PROXIES`.

### Cache và SEO headless

- Cấu hình VaniShop gửi webhook đến `/api/internal/revalidate` của Next.js. Dùng bí mật HMAC riêng với `VANISHOP_REVALIDATE_SECRET`, khớp `VANI_STOREFRONT_REVALIDATE_SECRET` ở Laravel. Webhook chạy qua queue, làm mới cache dữ liệu công khai khi sửa catalog, menu hoặc nội dung.
- `/robots.txt`, `/sitemap.xml` và các phần sitemap đọc từ Storefront API. Sitemap gồm mọi ngôn ngữ cửa hàng bật.
- Tiếng Anh ở `/en/…` khi `en` bật trong Admin, cùng đường dẫn với Blade (ADR-038). Mã viết theo đường dẫn và câu tiếng Việt: `proxy.ts` đổi `/en/products/x` về `app/san-pham/[slug]`, `components/link.tsx` đổi link, `localHref()` cho `redirect()`, `useHref()` cho `fetch("/api/…")`. Thêm trang thì thêm dòng ở `lib/i18n/paths.ts`; thêm chữ thì bọc `t("…")` và thêm bản dịch ở `lib/i18n/en.ts` (thiếu thì không biên dịch được, `npm test` báo chuỗi chưa bọc).
- Ngôn ngữ mặc định của cửa hàng phải là `vi`: đường dẫn không tiền tố của Next luôn là tiếng Việt.

# Mã nguồn bên thứ ba

Giao diện khởi đầu lấy từ **Next.js Commerce** (Vercel, giấy phép MIT), commit `f7521d5` (2026-10-19).
Toàn văn giấy phép: [LICENSE.upstream-nextjs-commerce.md](LICENSE.upstream-nextjs-commerce.md).

- `template/`: mã gốc chưa port (lớp dữ liệu Shopify, trang sản phẩm, tìm kiếm, giỏ). Không build. Mỗi giai đoạn port phần cần dùng sang `app/`, `components/` rồi xoá khỏi `template/`.
- Phần đã port (`app/layout.tsx`, `components/layout/**`) được sửa để dùng Storefront API của VaniShop.

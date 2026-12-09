# Web đọc truyện (Truyện Nhà)

Next.js 15 + PostgreSQL (Prisma). Có phần đọc truyện, tài khoản, đăng truyện và trang quản trị.

## Chạy trên máy

```bash
npm install
docker compose up -d          # Postgres ở cổng 5433
npx prisma migrate dev        # tạo bảng
npm run db:seed               # dữ liệu mẫu (truyện giả) + tài khoản thử
npm run dev                   # http://localhost:3418
```

Tài khoản admin: tên đăng nhập `admin`, mật khẩu là `ADMIN_PASSWORD` trong `.env`.
Muốn có 30 truyện giả để thử giao diện: `SEED_SAMPLE=1 npm run db:seed` (đừng làm trên bản đang chạy thật).

## Bản đang chạy thật (https://truyen.iamthai.site)

- Web production chạy cổng **3417** (`npm start`), bản dev chạy cổng **3418** (`npm run dev`).
- Web chạy nền bằng launchd: `~/Library/LaunchAgents/site.iamthai.web-truyen.plist`, log ở `logs/web.log`.
- Cloudflare Tunnel `web-truyen` (cấu hình `~/.cloudflared/web-truyen.yml`) chạy bằng `~/Library/LaunchAgents/site.iamthai.web-truyen-tunnel.plist`.
- Cập nhật code: `npm run build` rồi `launchctl kickstart -k gui/$(id -u)/site.iamthai.web-truyen`.

## Tính năng

**Người đọc**
- Trang chủ: đang đọc dở, truyện hot, mới cập nhật, đã hoàn thành, top tuần
- Danh sách: truyện mới / hot / full, theo thể loại, theo tác giả
- Bảng xếp hạng theo ngày / tuần / tháng / mọi thời đại
- Tìm kiếm theo tên truyện hoặc tác giả, gõ không dấu cũng được
- Trang truyện: thông tin, chấm điểm 1–10, theo dõi, đọc từ đầu / mới nhất / đọc tiếp, danh sách chương có phân trang
- Trang đọc: chương trước/sau, chọn chương, phím ← →, chỉnh nền (sáng, giấy cũ, xanh, tối), phông, cỡ chữ, giãn dòng, độ rộng
- Bình luận theo truyện và theo chương
- Tủ truyện: truyện theo dõi (báo số chương mới), lịch sử đọc

**Người đăng truyện** (`/quan-ly`, vai trò UPLOADER)
- Tạo/sửa truyện: tên, tác giả, thể loại, giới thiệu, trạng thái, ảnh bìa (tải lên hoặc link)
- Viết/sửa/xóa chương, "lưu và viết chương tiếp"
- Nhập hàng loạt từ file .txt / .docx hoặc dán văn bản (tách theo dòng "Chương N: …")
- Truyện của người đăng phải được admin duyệt mới hiện công khai

**Admin** (`/admin`)
- Thống kê, duyệt / từ chối truyện, đặt truyện hot
- Quản lý người dùng: đổi vai trò, khóa tài khoản
- Quản lý thể loại, ẩn/xóa bình luận

**SEO**: URL dạng `/ten-truyen/chuong-12`, sitemap.xml, robots.txt, dữ liệu cấu trúc Book.

## Đưa lên mạng

- Cần một Postgres (Neon, Supabase, Railway hoặc VPS) → đặt `DATABASE_URL`, `AUTH_SECRET` (chuỗi ngẫu nhiên dài), `SITE_URL`.
- `npx prisma migrate deploy && npm run build && npm start`.
- Ảnh bìa tải lên được lưu ở thư mục `uploads/` trên máy chủ. Nếu chạy trên Vercel (không có ổ đĩa lâu dài) thì nên chuyển sang S3/R2.

## Lưu ý bản quyền

Chỉ đăng truyện bạn có quyền đăng. Dữ liệu mẫu trong seed là truyện giả.

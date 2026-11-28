# thangxhanh.github.io

Trang cá nhân và trang pháp lý (chính sách quyền riêng tư, điều khoản, xoá dữ liệu) cho các game / app của nhà phát
triển "ManhThang" trên Google Play.

## Đăng công khai ngay khi push

GitHub Actions (`.github/workflows/jekyll-gh-pages.yml`) build Jekyll và đăng lên GitHub Pages mỗi lần push lên `main`.
Không commit / push khi người dùng chưa duyệt nội dung.

## Cấu trúc: chung ở gốc, riêng vào thư mục riêng

- **Trang dùng chung để ở gốc**: dùng cho nhiều app / game, không nhắc tên app nào.
  - `index.html`: trang chủ.
  - `privacy-policy.html`: chính sách cho mọi game.
  - `apps-privacy-policy.html`: chính sách cho mọi app không phải game.
  - `delete-account.html`: trang xoá dữ liệu cho mọi app.
- **Trang riêng của một app để trong thư mục riêng**, đặt tên bằng tên app viết thường, không dấu, ví dụ
  `cadport/terms.html`. App mới cần trang riêng thì tạo thư mục mới (vd `chamcong/`), không đặt ở gốc.
- **Bắt buộc ở gốc dù là gì**:
  - `app-ads.txt`: AdMob chỉ đọc ở gốc tên miền; một file chung cho mọi app có quảng cáo.
  - `google*.html`: file xác minh tên miền của Google.
- `assets/` dùng chung cho cả trang (css, js, ảnh trang chủ).
- Trang trong thư mục con trỏ tài nguyên và trang gốc bằng `../` (`../assets/css/site.css`, `../apps-privacy-policy.html`).

## Viết trang dùng chung

- Không nhắc tên app. Mỗi mục viết theo loại xử lý dữ liệu, mở đầu "If an app… / Nếu ứng dụng…".
- Chỉ sửa trang chung khi một app dùng **loại** dữ liệu / dịch vụ chưa có mục nào mô tả. Thêm app cùng loại thì không
  sửa trang, chỉ khai Data safety của app đó trên Play.
- Mọi câu khẳng định trên trang chung phải đúng cho **mọi** app trỏ tới trang đó.

## Quy ước trang

- Mỗi trang có đủ tiếng Anh và tiếng Việt: `<div lang="en">` và `<div lang="vi">`, chuyển bằng nút EN / VI trong `assets/js/site.js`.
- Trang pháp lý dùng `assets/css/legal.css`. Chép khung `<head>`, header, footer từ trang có sẵn.
- Email liên hệ: viết `{{ site.contact_email }}`, giá trị đặt một chỗ trong `_config.yml`. Trang có Liquid phải mở
  đầu bằng front matter `---` / `layout: null` / `---`.
- File không được đăng công khai (như `CLAUDE.md`) phải nằm trong `exclude` của `_config.yml`.
- Kiểm hiển thị ở bề ngang điện thoại (375px, không tràn ngang) trước khi đưa người dùng duyệt. Mở bằng `file://`
  thì Liquid không chạy: thay `{{ site.contact_email }}` và bỏ front matter vào bản tạm, rồi xem qua server tĩnh.

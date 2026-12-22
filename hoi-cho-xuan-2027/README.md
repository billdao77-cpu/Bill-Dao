# Hội chợ Xuân - Chào năm mới 2027

Trang đăng ký gian hàng, gộp vào phần mềm Nam Hòa. Đăng ký gửi thẳng vào tab "Đăng ký" của mục Hội chợ & Sự kiện; gian trống và giá thuê lấy từ phần mềm, không có cơ sở dữ liệu riêng.

- `web/`: trang cho đơn vị đăng ký, đặt tại `public_html/hoi-cho-xuan-2027/`. Sửa thông tin ở `web/cau-hinh.js`.
- `nam-hoa/`: sơ đồ cho trang quản trị, chép vào `public_html/pho-di-bo-nam-hoa/`.
- Kiểm thử: `node --test test/logic.test.mjs`

## Cài đặt

Sao lưu cơ sở dữ liệu và các tệp sẽ sửa trước khi làm.

1. Tạo sự kiện mới (không dùng "Sao chép" từ Phiên chợ): tên "Hội chợ Xuân - Chào năm mới 2027", khai mạc 26/12/2026, kết thúc 03/01/2027, địa điểm "Quảng trường Nguyễn Văn Linh, tỉnh Hưng Yên". Đơn vị tổ chức để trống nếu chưa có.
2. Tạo 4 khu và 49 gian, trạng thái "trong". Giá để 0 cho tới khi Ban Tổ chức chốt; giá 0 thì trang ghi "Giá thuê sẽ do Ban Tổ chức thông báo".

   | Tên khu | Mã gian | Kích thước |
   |---|---|---|
   | Dãy phía Bắc (PB) | PB-01 đến PB-20 | 3m × 3m |
   | Khu gỗ (GO) | GO-01 đến GO-08 | 8,75m × 5m |
   | Dãy phía Nam (PN) | PN-21 đến PN-40 | 3m × 3m |
   | Khu thắng cố (TC) | TC-01 | 35m × 10m |

   Màn hình quản trị không có nút tạo khu: xem `api/hoi_cho.php` có hỗ trợ không, nếu không thì thêm 4 dòng vào bảng khu vực.
3. Mã sự kiện (số sau `?id=`) đang ghi là 2. Nếu khác, sửa ở `web/cau-hinh.js` và `nam-hoa/assets/data/so-do-hoi-cho-xuan-2027.js`.
4. Tải `web/` và `nam-hoa/assets/` lên đúng chỗ.
5. Trong `assets/js/hoi-cho.js`, thêm vào `STATIC_PLAN`:

   ```js
   2: { data: 'assets/data/so-do-hoi-cho-xuan-2027.js?v=1', img: 'assets/img/so-do-hoi-cho-xuan-2027.webp' },
   ```

   rồi tăng số `?v=` của tệp này trong `hoi-cho.html`.
6. Trong `dang-ky-gian-hang.html`, thêm ngay sau `<head>` để link chép từ trang quản trị mở đúng trang:

   ```html
   <script>if (new URLSearchParams(location.search).get('id') === '2') location.replace('../hoi-cho-xuan-2027/');</script>
   ```
7. Kiểm tra đồng bộ Google Sheet (tab DONG_BO_GIAN) chỉ áp dụng cho sự kiện 1.
8. Gửi một đăng ký thử, xem nó hiện trong tab Đăng ký của sự kiện mới rồi xóa đúng đăng ký thử đó. Kiểm tra trang Phiên chợ (`?id=1`) vẫn như cũ.

# Đăng ký gian hàng Hội chợ Xuân - Chào năm mới 2027

Trang công khai để các đơn vị chọn gian trên sơ đồ, gửi hồ sơ và tra cứu kết quả; trang quản trị để Ban Tổ chức duyệt, xếp gian, ghi nhận tiền dịch vụ và xuất Excel.

## Chạy

Cần Node.js 22.13 trở lên, không phải cài thêm thư viện.

```bash
npm start
```

- Trang đăng ký: http://localhost:3027/
- Trang quản trị: http://localhost:3027/quan-tri
- Mật khẩu quản trị được tạo ở lần chạy đầu, lưu trong `data/mat-khau-quan-tri.txt`. Có thể tự đặt bằng biến `ADMIN_PASSWORD`.

Kiểm thử: `npm test`

## Thông tin cần điền trong `config.json`

Mục để `null` sẽ hiện là "Đang cập nhật". Khởi động lại sau khi sửa.

| Mục | Ý nghĩa |
| --- | --- |
| `donViToChuc` | Đơn vị tổ chức hội chợ, hiện ở chân trang |
| `donViTiepNhan`, `dienThoai`, `email` | Đầu mối nhận hồ sơ, đang lấy từ htpg.com.vn |
| `noiQuy`, `loaiKiot` | Đường dẫn nội quy và các loại ki-ốt, đang lấy từ htpg.com.vn |
| `thoiGian`, `diaDiem` | Hiện ở đầu trang |
| `hanDangKy` | Dạng `2027-01-20T17:00:00+07:00`; quá giờ này trang tự ngừng nhận hồ sơ |
| `moDangKy` | `false` để tạm đóng đăng ký |
| `soGianToiDa` | Số gian tối đa cho mỗi số điện thoại |
| `khu` | Danh sách khu: số gian, `tienDichVu` cho một gian (đồng), màu |
| `soDoDuKien` | Đổi thành `false` khi sơ đồ đã chốt |

**Các khu và số gian hiện có là dự kiến.** Tổng 85 gian khớp số ki-ốt đã quy hoạch công bố trên htpg.com.vn, còn cách chia thành sáu khu là đề xuất. Hãy chốt trước khi mở đăng ký: giảm số gian sau khi đã có hồ sơ có thể làm hồ sơ cũ trỏ tới gian không còn tồn tại.

## Quy tắc

- Gian được giữ ngay khi gửi hồ sơ; từ chối hoặc hủy hồ sơ sẽ trả gian về trạng thái trống.
- Mỗi gian chỉ thuộc một hồ sơ, kể cả khi nhiều đơn vị gửi cùng lúc.
- Phải xếp số gian trước khi duyệt.
- Chương trình không tự gửi email hay SMS; đơn vị tra cứu bằng mã hồ sơ và số điện thoại.

## Đưa lên mạng

Cần máy chủ chạy được Node.js và có ổ đĩa lưu lâu dài (GitHub Pages không dùng được). Đặt sau proxy HTTPS như Nginx hoặc Caddy và chạy với `TRUST_PROXY=1`; chỉ bật biến này khi có proxy.

Biến khác: `PORT` (mặc định 3027), `DATA_DIR` (mặc định `data/`). Thư mục dữ liệu chứa thông tin cá nhân của người đăng ký: sao lưu cả thư mục khi chương trình đã dừng, không đưa lên Git.

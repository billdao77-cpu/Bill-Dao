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
| `donViTiepNhan`, `dienThoai`, `email` | Đầu mối nhận hồ sơ, hiện ở chân trang |
| `noiQuy` | Đường dẫn nội quy; có thì người đăng ký phải cam kết chấp hành |
| `nganhHang`, `nganhThucPham` | Danh sách ngành hàng; ngành nào hỏi số giấy an toàn thực phẩm |
| `thoiGian`, `diaDiem` | Hiện ở đầu trang |
| `hanDangKy` | Dạng `2027-01-20T17:00:00+07:00`; quá giờ này trang tự ngừng nhận hồ sơ |
| `moDangKy` | `false` để tạm đóng đăng ký |
| `soGianToiDa` | Số gian tối đa cho mỗi số điện thoại |
| `khu` | Từng khu: kích thước, `tienDichVu` một gian (đồng), `viTri` trên mặt bằng (x, y, rộng, sâu, tính bằng mét), số gian theo từng hàng |
| `soDoDuKien` | Đổi thành `false` khi sơ đồ đã chốt |

Sơ đồ lấy theo bản vẽ mặt bằng MB-01, cập nhật lần 3, lập 22/12/2026: 40 gian 3 × 3 m (01-40), 8 gian gỗ, 1 khu thắng cố. Đừng đổi tên hoặc bỏ gian khi đã có hồ sơ, vì hồ sơ cũ sẽ trỏ tới gian không còn tồn tại.

## Quy tắc

- Gian được giữ ngay khi gửi hồ sơ; từ chối hoặc hủy hồ sơ sẽ trả gian về trạng thái trống.
- Mỗi gian chỉ thuộc một hồ sơ, kể cả khi nhiều đơn vị gửi cùng lúc.
- Phải xếp số gian trước khi duyệt.
- Chương trình không tự gửi email hay SMS; đơn vị tra cứu bằng mã hồ sơ và số điện thoại.

## Đưa lên mạng

Cần máy chủ chạy được Node.js và có ổ đĩa lưu lâu dài (GitHub Pages không dùng được). Đặt sau proxy HTTPS như Nginx hoặc Caddy và chạy với `TRUST_PROXY=1`; chỉ bật biến này khi có proxy.

Biến khác: `PORT` (mặc định 3027), `DATA_DIR` (mặc định `data/`). Thư mục dữ liệu chứa thông tin cá nhân của người đăng ký: sao lưu cả thư mục khi chương trình đã dừng, không đưa lên Git.

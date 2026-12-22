# Đăng ký gian hàng Hội chợ Xuân - Chào năm mới 2027

Trang công khai để các đơn vị chọn gian trên sơ đồ, gửi hồ sơ và tra cứu kết quả; trang quản trị để Ban Tổ chức duyệt, xếp gian, ghi nhận tiền dịch vụ và xuất Excel.

## Đưa lên hosting htpg.com.vn

Cần PHP 7.4 trở lên. Không phải tạo cơ sở dữ liệu.

1. Mở `web/rieng/cai-dat.php`, đặt mật khẩu quản trị (ít nhất 10 ký tự).
2. Tải toàn bộ nội dung thư mục `web/` lên hosting, vào thư mục mới `hoi-cho-xuan-2027` nằm cạnh `index.html` của trang.
3. Mở `https://htpg.com.vn/hoi-cho-xuan-2027/`, gửi một hồ sơ thử.
4. Vào `https://htpg.com.vn/hoi-cho-xuan-2027/quan-tri.html`, đăng nhập và chuyển hồ sơ thử sang "Đã hủy".

Nếu trang báo thư mục `rieng` chưa cho phép ghi, cấp quyền 755 (hoặc 775) cho thư mục đó. Nếu báo chưa bật SQLite, tạo cơ sở dữ liệu MySQL trên hosting rồi điền vào `cai-dat.php`; chương trình tự tạo bảng.

**Khi cập nhật phiên bản mới:** không xóa thư mục `rieng` và không ghi đè `rieng/cai-dat.php`. Tệp `khoa.php` và `dang-ky-*.db` trong đó là toàn bộ hồ sơ.

### Đẩy lên tự động

Lưu năm mục trong GitHub, Settings > Secrets and variables > Actions của kho mã: `FTP_MAY_CHU`, `FTP_TAI_KHOAN`, `FTP_MAT_KHAU`, `FTP_THU_MUC` (thư mục chứa `index.html` của trang, thường là `public_html`), `QUAN_TRI_MAT_KHAU`. Sau đó mỗi lần `web/` thay đổi trên nhánh, `day-len.sh` tải lên hosting qua FTP có mã hóa.

Cách này không xóa hồ sơ, nhưng ghi đè `config.json` và `rieng/cai-dat.php`: hãy sửa cấu hình trong kho mã, không sửa trực tiếp trên hosting.

## Chạy thử trên máy

```bash
php -S localhost:8000 -t web
```

Kiểm thử (cần Node.js): `node --test test/server.test.mjs`

## Thông tin cần điền trong `web/config.json`

Mục để `null` sẽ hiện là "Đang cập nhật". Sửa xong có hiệu lực ngay.

| Mục | Ý nghĩa |
| --- | --- |
| `donViToChuc` | Đơn vị tổ chức hội chợ, hiện ở chân trang |
| `donViTiepNhan`, `dienThoai`, `email` | Đầu mối nhận hồ sơ, hiện ở chân trang |
| `noiQuy` | Đường dẫn nội quy; có thì người đăng ký phải cam kết chấp hành |
| `nganhHang`, `nganhThucPham` | Danh sách ngành hàng; ngành nào hỏi số giấy an toàn thực phẩm |
| `thoiGian`, `diaDiem` | Hiện ở đầu trang |
| `hanDangKy` | Dạng `2026-12-25T17:00:00+07:00`; quá giờ này trang tự ngừng nhận hồ sơ. Để `null` là không đặt hạn, trang ghi "Đến khi hết gian" |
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

## Sao lưu

Xuất Excel hằng ngày từ trang quản trị, và tải cả thư mục `rieng` về máy. Thư mục này chứa thông tin cá nhân của người đăng ký, không gửi công khai và không đưa lên Git.

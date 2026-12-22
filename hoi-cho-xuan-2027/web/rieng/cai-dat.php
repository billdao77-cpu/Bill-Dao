<?php
// Cài đặt riêng của Ban Tổ chức. Tệp này không xem được từ trình duyệt.
return [
    // BẮT BUỘC: đặt mật khẩu trang quản trị, ít nhất 10 ký tự, giữa hai dấu nháy đơn.
    'matKhau' => '',

    // Để trống thì dữ liệu lưu trong một tệp SQLite ở thư mục này (không cần tạo cơ sở dữ liệu).
    // Muốn dùng MySQL thì điền, ví dụ: 'mysql:host=localhost;dbname=ten_csdl;charset=utf8mb4'
    'csdl' => '',
    'csdlTaiKhoan' => '',
    'csdlMatKhau' => '',
];

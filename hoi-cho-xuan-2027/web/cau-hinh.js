// Cấu hình trang đăng ký. Số gian trống và giá lấy trực tiếp từ phần mềm Nam Hòa.
const day = (ma, tu, den) => Array.from({ length: den - tu + 1 }, (_, i) => `${ma}-${String(tu + i).padStart(2, '0')}`);

export default {
  api: '../pho-di-bo-nam-hoa/api/hoi_cho_dang_ky.php',
  suKienId: 2,                    // mã số hội chợ này trong phần mềm (số sau ?id= ở hoi-cho.html)
  ngayKhaiMac: '2026-12-26',      // đối chiếu để không gửi nhầm sang hội chợ khác
  moDangKy: true,                 // false = ngừng nhận đăng ký
  thoiGian: '26/12/2026 - 03/01/2027',
  diaDiem: 'Quảng trường Nguyễn Văn Linh, tỉnh Hưng Yên',
  dienThoai: '0886 123 838',
  soGianToiDa: 4,
  loaiHinh: ['Doanh nghiệp', 'Hợp tác xã', 'Hộ kinh doanh', 'Làng nghề, nghệ nhân', 'Cơ quan, tổ chức', 'Cá nhân'],
  nganhHang: ['Nông sản, đặc sản, OCOP', 'Ẩm thực, đồ uống', 'Thủ công mỹ nghệ, quà lưu niệm', 'Hoa, cây cảnh, quà Tết', 'Du lịch, dịch vụ', 'Thời trang, gia dụng, tiêu dùng', 'Trò chơi, trải nghiệm', 'Khác'],
  nganhThucPham: ['Nông sản, đặc sản, OCOP', 'Ẩm thực, đồ uống'],
  // viTri: x, y, rộng, sâu trên mặt bằng MB-01, tính bằng mét
  khu: [
    { ma: 'PB', ten: 'Dãy phía Bắc', kichThuoc: '3 × 3 m', mau: '#12408f', viTri: [20, 4.5, 30, 6],
      hang: [{ mat: 'Mặt mở ra vỉa hè', gian: day('PB', 1, 10) }, { mat: 'Mặt mở vào sân sinh hoạt chung', gian: day('PB', 11, 20) }] },
    { ma: 'GO', ten: 'Khu gỗ', kichThuoc: '8,75 × 5 m', mau: '#80501c', viTri: [59.5, 4.5, 35, 10],
      hang: [{ mat: 'Mặt mở ra mặt đường', gian: day('GO', 1, 4) }, { mat: 'Mặt mở vào không gian trung tâm', gian: day('GO', 5, 8) }] },
    { ma: 'PN', ten: 'Dãy phía Nam', kichThuoc: '3 × 3 m', mau: '#12408f', viTri: [20, 44.5, 30, 6],
      hang: [{ mat: 'Mặt mở vào sân sinh hoạt chung', gian: day('PN', 21, 30) }, { mat: 'Mặt mở ra vỉa hè', gian: day('PN', 31, 40) }] },
    { ma: 'TC', ten: 'Khu thắng cố', kichThuoc: '35 × 10 m', mau: '#b8401a', viTri: [59.5, 40.5, 35, 10],
      hang: [{ mat: 'Nguyên khu, có dải bếp phía Nam', gian: ['TC-01'] }] },
  ],
};

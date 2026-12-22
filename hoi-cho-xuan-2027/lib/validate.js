// Kiểm tra dữ liệu hồ sơ. Trả về { data, errors }; errors rỗng nghĩa là hợp lệ.
export const LOAI_HINH = ['Doanh nghiệp', 'Hợp tác xã', 'Hộ kinh doanh', 'Làng nghề, nghệ nhân', 'Cơ quan, tổ chức', 'Cá nhân'];

export function chuanSdt(v) {
  let s = String(v ?? '').replace(/[\s.()-]/g, '');
  if (s.startsWith('+84')) s = '0' + s.slice(3);
  else if (/^84\d{9,10}$/.test(s)) s = '0' + s.slice(2);
  return /^0[35789]\d{8}$/.test(s) || /^02\d{9}$/.test(s) ? s : null;
}

export const gianKhu = (k) => k.hang.flatMap((h) => h.gian);
export const dsGian = (cfg) =>
  cfg.khu.flatMap(gianKhu);

export function kiemTra(cfg, body) {
  const errors = {}, data = {};
  const chu = (k, ten, max, batBuoc) => {
    const v = typeof body[k] === 'string' ? body[k].normalize('NFC').trim() : '';
    if (batBuoc && !v) errors[k] = `Vui lòng nhập ${ten}.`;
    else if (v.length > max) errors[k] = `Tối đa ${max} ký tự.`;
    data[k] = v;
  };
  chu('tenDonVi', 'tên đơn vị', 160, true);
  chu('nguoiLienHe', 'họ tên người liên hệ', 100, true);
  chu('diaChi', 'địa chỉ', 240, true);
  chu('sanPham', 'sản phẩm trưng bày', 1000, true);
  chu('email', 'email', 160);
  chu('maSoThue', 'mã số thuế', 20);
  chu('giayAttp', 'số giấy an toàn thực phẩm', 80);
  chu('yeuCau', 'yêu cầu khác', 1000);

  data.loaiHinh = body.loaiHinh;
  if (!LOAI_HINH.includes(body.loaiHinh)) errors.loaiHinh = 'Vui lòng chọn loại hình.';

  data.dienThoai = chuanSdt(body.dienThoai);
  if (!data.dienThoai) errors.dienThoai = 'Số điện thoại chưa đúng, ví dụ 0912 345 678.';
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'Email chưa đúng định dạng.';
  data.maSoThue = data.maSoThue.replace(/\s/g, '');
  if (data.maSoThue && !/^(\d{10}(-?\d{3})?|\d{12})$/.test(data.maSoThue))
    errors.maSoThue = 'Mã số thuế gồm 10, 12 hoặc 13 chữ số.';

  data.congSuat = body.congSuat === '' || body.congSuat == null ? 0 : Number(body.congSuat);
  if (!Number.isInteger(data.congSuat) || data.congSuat < 0 || data.congSuat > 50000)
    errors.congSuat = 'Nhập số watt từ 0 đến 50.000.';

  data.dungLua = body.dungLua;
  if (!['Có', 'Không'].includes(body.dungLua)) errors.dungLua = 'Vui lòng chọn Có hoặc Không.';
  data.nganhHang = body.nganhHang;
  if (!cfg.nganhHang.includes(body.nganhHang)) errors.nganhHang = 'Vui lòng chọn ngành hàng.';

  data.khu = body.khu;
  const khu = cfg.khu.find((k) => k.ma === body.khu);
  if (!khu) errors.khu = 'Vui lòng chọn khu.';

  const tatCa = new Set(dsGian(cfg));
  data.gian = Array.isArray(body.gian) ? [...new Set(body.gian)].sort() : [];
  if (data.gian.some((g) => !tatCa.has(g))) errors.gian = 'Có gian không tồn tại trong sơ đồ.';
  else if (khu && data.gian.some((g) => !gianKhu(khu).includes(g))) errors.gian = 'Các gian phải cùng khu đã chọn.';

  data.soLuong = data.gian.length || Number(body.soLuong);
  if (!Number.isInteger(data.soLuong) || data.soLuong < 1 || data.soLuong > cfg.soGianToiDa)
    errors.soLuong = `Mỗi đơn vị đăng ký từ 1 đến ${cfg.soGianToiDa} gian.`;
  else if (khu && data.soLuong > gianKhu(khu).length) errors.soLuong = `Khu này chỉ có ${gianKhu(khu).length} gian.`;
  return { data, errors };
}

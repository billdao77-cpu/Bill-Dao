// Hàm thuần, không đụng tới trang: dùng chung cho trình duyệt và kiểm thử.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const tien = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' đồng';
export const gianKhu = (k) => k.hang.flatMap((h) => h.gian);
export const khuCuaGian = (cfg, ma) => cfg.khu.find((k) => gianKhu(k).includes(ma));

/** PB-01 → 01 (số trên bản vẽ), GO-05 → Gỗ 5, TC-01 → Thắng cố */
export function nhan(ma) {
  const [khu, so] = ma.split('-');
  return khu === 'GO' ? `Gỗ ${Number(so)}` : khu === 'TC' ? 'Thắng cố' : so;
}

export function chuanSdt(v) {
  let s = String(v ?? '').replace(/[\s.()-]/g, '');
  if (s.startsWith('+84')) s = '0' + s.slice(3);
  else if (/^84\d{9,10}$/.test(s)) s = '0' + s.slice(2);
  return /^(0[35789]\d{8}|02\d{9})$/.test(s) ? s : null;
}

/** Ghép trả lời của phần mềm Nam Hòa vào cấu hình. Báo lỗi nếu mã sự kiện trỏ nhầm hội chợ khác. */
export function docApi(cfg, d) {
  if (d?.su_kien?.ngay_khai_mac !== cfg.ngayKhaiMac) throw new Error('Mã sự kiện không khớp hội chợ này.');
  const gian = new Map(d.gian.map((g) => [g.ma_o, g])), khuMo = new Map(d.khu.map((k) => [k.id, k]));
  const conTrong = new Set(), idKhu = {}, gia = {};
  for (const k of cfg.khu) for (const ma of gianKhu(k)) {
    const g = gian.get(ma), kh = g && khuMo.get(g.khu_vuc_id);
    if (!kh) continue;
    idKhu[k.ma] = kh.id;
    gia[k.ma] = Number(kh.gia) || null;
    if (g.trong) conTrong.add(ma);
  }
  if (!Object.keys(idKhu).length) throw new Error('Chưa có gian nào của hội chợ này trong phần mềm.');
  return { conTrong, idKhu, gia };
}

export function kiemTra(cfg, f, chon) {
  const e = {}, can = (k, loi) => { if (!String(f[k] ?? '').trim()) e[k] = loi; };
  can('tenDonVi', 'Vui lòng nhập tên đơn vị.');
  can('loaiHinh', 'Vui lòng chọn loại hình.');
  can('nguoiLienHe', 'Vui lòng nhập họ tên người liên hệ.');
  can('diaChi', 'Vui lòng nhập địa chỉ.');
  can('khu', 'Vui lòng chọn khu.');
  can('nganhHang', 'Vui lòng chọn ngành hàng.');
  can('sanPham', 'Vui lòng nhập sản phẩm trưng bày.');
  can('dungLua', 'Vui lòng chọn Có hoặc Không.');
  if (!chuanSdt(f.dienThoai)) e.dienThoai = 'Số điện thoại chưa đúng, ví dụ 0912 345 678.';
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Email chưa đúng định dạng.';
  if (f.maSoThue.trim() && !/^(\d{10}(-?\d{3})?|\d{12})$/.test(f.maSoThue.replace(/\s/g, ''))) e.maSoThue = 'Mã số thuế gồm 10, 12 hoặc 13 chữ số.';
  if (f.congSuat !== '' && !(Number.isInteger(Number(f.congSuat)) && f.congSuat >= 0 && f.congSuat <= 50000)) e.congSuat = 'Nhập số watt từ 0 đến 50.000.';
  const k = cfg.khu.find((x) => x.ma === f.khu);
  if (k && !chon.length && Number(f.soLuong) > gianKhu(k).length) e.soLuong = `Khu này chỉ có ${gianKhu(k).length} gian.`;
  if (!f.dongY) e.dongY = 'Cần đánh dấu đồng ý trước khi gửi.';
  return e;
}

/** Đổi sang đúng các trường phần mềm Nam Hòa nhận; mục không có cột riêng thì ghi vào ghi chú. */
export function soanGui(cfg, f, chon, idKhu) {
  const t = (k) => String(f[k] ?? '').trim();
  const ghi = [
    `Loại hình: ${t('loaiHinh')}`, t('maSoThue') && `Mã số thuế: ${t('maSoThue')}`,
    cfg.nganhThucPham.includes(f.nganhHang) && t('giayAttp') && `Giấy ATTP: ${t('giayAttp')}`,
    t('congSuat') && `Điện: ${t('congSuat')} W`, `Dùng lửa, gas, than: ${t('dungLua')}`, t('yeuCau') && `Yêu cầu: ${t('yeuCau')}`,
  ].filter(Boolean).join('; ');
  return {
    su_kien_id: cfg.suKienId, ten_don_vi: t('tenDonVi'), dai_dien: t('nguoiLienHe'), dien_thoai: chuanSdt(f.dienThoai), email: t('email'), dia_chi: t('diaChi'),
    nganh_hang: `${f.nganhHang}: ${t('sanPham')}`, khu_vuc_id: idKhu[f.khu], so_gian: chon.length || Number(f.soLuong), gian_mong_muon: chon.join(', '),
    ghi_chu: ghi, dong_y: true, website: f.website,
  };
}

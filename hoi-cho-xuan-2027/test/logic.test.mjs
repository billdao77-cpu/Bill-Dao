// Chạy: node --test test/logic.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import cfg from '../web/cau-hinh.js';
import { gianKhu, nhan, chuanSdt, docApi, kiemTra, soanGui } from '../web/logic.js';

const ma = cfg.khu.flatMap(gianKhu);
const f = { tenDonVi: ' HTX Thử ', loaiHinh: 'Hợp tác xã', maSoThue: '', nguoiLienHe: 'Người Thử', diaChi: 'Phố Hiến', dienThoai: '+84 912.345.678', email: '', khu: 'GO', soLuong: '2', nganhHang: 'Ẩm thực, đồ uống', sanPham: 'Bún', giayAttp: 'AT1', congSuat: '3000', dungLua: 'Có', yeuCau: '', dongY: true, website: '' };
export const traLoi = (giu = []) => ({
  su_kien: { ngay_khai_mac: '2026-12-26' }, khu: cfg.khu.map((k, i) => ({ id: 21 + i, gia: i ? 0 : 5000000 })),
  gian: cfg.khu.flatMap((k, i) => gianKhu(k).map((m) => ({ ma_o: m, khu_vuc_id: 21 + i, trong: !giu.includes(m) }))),
});

test('49 vị trí đúng bản vẽ MB-01', () => {
  assert.equal(new Set(ma).size, 49);
  assert.deepEqual(['PB-01', 'PN-40', 'GO-05', 'TC-01'].map(nhan), ['01', '40', 'Gỗ 5', 'Thắng cố']);
});
test('đọc gian trống, giá và mã khu', () => {
  const d = docApi(cfg, traLoi(['PB-03']));
  assert.equal(d.conTrong.size, 48);
  assert.ok(!d.conTrong.has('PB-03'));
  assert.deepEqual(d.idKhu, { PB: 21, GO: 22, PN: 23, TC: 24 });
  assert.equal(d.gia.PB, 5000000);
  assert.equal(d.gia.GO, null);
});
test('không nhận nhầm sang hội chợ khác', () => {
  assert.throws(() => docApi(cfg, { ...traLoi(), su_kien: { ngay_khai_mac: '2026-12-24' } }));
  assert.throws(() => docApi(cfg, { ...traLoi(), gian: [] }));
});
test('kiểm tra và soạn đúng trường của phần mềm Nam Hòa', () => {
  assert.deepEqual(kiemTra(cfg, f, []), {});
  assert.deepEqual(Object.keys(kiemTra(cfg, { ...f, dienThoai: '123', dongY: false, khu: 'TC' }, [])).sort(), ['dienThoai', 'dongY', 'soLuong']);
  const b = soanGui(cfg, f, ['GO-05', 'GO-06'], { GO: 22 });
  assert.equal(b.dien_thoai, '0912345678');
  assert.equal(b.gian_mong_muon, 'GO-05, GO-06');
  assert.equal(b.khu_vuc_id, 22);
  assert.equal(b.so_gian, 2);
  assert.match(b.ghi_chu, /Giấy ATTP: AT1; Điện: 3000 W; Dùng lửa, gas, than: Có/);
});
test('không vượt độ dài cột', () => {
  const d = 'ắ';
  const b = soanGui(cfg, { ...f, nganhHang: 'Thời trang, gia dụng, tiêu dùng', sanPham: d.repeat(200), yeuCau: d.repeat(600) }, [], {});
  assert.ok(b.nganh_hang.length <= 255 && b.ghi_chu.length <= 1000);
});
test('chuẩn hóa điện thoại', () => { assert.equal(chuanSdt('0221 3 123 456'), '02213123456'); assert.equal(chuanSdt('12'), null); });

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { taoUngDung } from '../server.js';
import { chuanSdt, dsGian } from '../lib/validate.js';

const config = JSON.parse(fs.readFileSync(new URL('../config.json', import.meta.url)));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hoi-cho-'));
let server, goc, cookie = '';

const goi = async (method, url, body, cfg = {}) => {
  const r = await fetch((cfg.goc ?? goc) + url, { method, headers: { ...(body && { 'Content-Type': 'application/json' }), ...(cfg.cookie !== undefined ? {} : { cookie }) }, body: body && JSON.stringify(body) });
  return { status: r.status, headers: r.headers, body: await r.json() };
};
let so = 10000000;
const mau = (x = {}) => ({ tenDonVi: 'HTX Thử Nghiệm', loaiHinh: 'Hợp tác xã', nguoiLienHe: 'Người Thử', dienThoai: '09' + so++, diaChi: 'Phố Hiến', sanPham: 'Long nhãn', dungLua: 'Không', nganhHang: 'Khác', khu: 'BAC', gian: [], soLuong: 1, dongY: true, ...x });
const mo = (s) => new Promise((ok) => s.listen(0, '127.0.0.1', () => ok(`http://127.0.0.1:${s.address().port}`)));

before(async () => { server = taoUngDung({ config, dataDir: dir, adminPassword: 'bi-mat' }); goc = await mo(server); });
after(() => { server.closeAllConnections(); server.close(); });

test('chuẩn hóa số điện thoại', () => {
  assert.equal(chuanSdt('+84 912.345.678'), '0912345678');
  assert.equal(chuanSdt('0221 3 123 456'), '02213123456');
  assert.equal(chuanSdt('12345'), null);
});

test('đăng ký rồi tra cứu; sai số điện thoại thì không thấy', async () => {
  const m = mau({ gian: ['02', '01'] });
  const r = await goi('POST', '/api/dang-ky', m);
  assert.equal(r.status, 201);
  assert.deepEqual(r.body.gian, ['01', '02']);
  assert.equal(r.body.soLuong, 2);
  assert.equal((await goi('POST', '/api/tra-cuu', { ma: r.body.ma.toLowerCase(), dienThoai: m.dienThoai })).body.trangThai, 'cho_duyet');
  assert.equal((await goi('POST', '/api/tra-cuu', { ma: r.body.ma, dienThoai: '0900000000' })).status, 404);
  assert.equal((await goi('GET', '/api/hoi-cho')).body.daGiu['01'], 'cho_duyet');
});

test('nhiều đơn vị cùng giành một gian: chỉ một đơn vị được', async () => {
  const kq = await Promise.all(Array.from({ length: 6 }, () => goi('POST', '/api/dang-ky', mau({ gian: ['05', '06'] }))));
  assert.deepEqual(kq.map((r) => r.status).sort(), [201, 409, 409, 409, 409, 409]);
});

test('từ chối dữ liệu sai', async () => {
  const r = await goi('POST', '/api/dang-ky', { khu: 'BAC', gian: ['21'] });
  assert.equal(r.status, 422);
  for (const k of ['tenDonVi', 'dienThoai', 'loaiHinh', 'dungLua', 'nganhHang', 'gian', 'dongY']) assert.ok(r.body.errors[k], k);
  assert.equal((await goi('POST', '/api/dang-ky', mau({ gian: ['99'] }))).status, 422);
  assert.equal((await goi('POST', '/api/dang-ky', mau({ soLuong: 5 }))).status, 422);
});

test('sơ đồ đúng bản vẽ MB-01: 40 gian, 8 gian gỗ, 1 khu thắng cố', async () => {
  const d = dsGian(config);
  assert.equal(new Set(d).size, 49);
  assert.equal(d.length, 49);
  assert.equal((await goi('POST', '/api/dang-ky', mau({ khu: 'TC', soLuong: 2 }))).status, 422);
});

test('một số điện thoại không gom quá số gian tối đa', async () => {
  const dienThoai = '0388888888';
  assert.equal((await goi('POST', '/api/dang-ky', mau({ dienThoai, soLuong: 3 }))).status, 201);
  assert.equal((await goi('POST', '/api/dang-ky', mau({ dienThoai, soLuong: 2 }))).status, 422);
});

test('quản trị: phân quyền, duyệt, trả gian, xuất Excel', async () => {
  assert.equal((await goi('GET', '/api/admin/ho-so')).status, 401);
  assert.equal((await goi('GET', '/api/admin/excel')).status, 401);
  assert.equal((await goi('PATCH', '/api/admin/ho-so/1', { trangThai: 'da_duyet' })).status, 401);
  assert.equal((await goi('POST', '/api/admin/dang-nhap', { matKhau: 'sai' })).status, 401);
  cookie = (await goi('POST', '/api/admin/dang-nhap', { matKhau: 'bi-mat' })).headers.get('set-cookie').split(';')[0];

  const m = mau({ khu: 'GO', tenDonVi: '=1+1 <Quán>' });
  const { ma } = (await goi('POST', '/api/dang-ky', m)).body;
  const { id } = (await goi('GET', '/api/admin/ho-so')).body.find((r) => r.ma === ma);
  const sua = (b) => goi('PATCH', '/api/admin/ho-so/' + id, b);
  assert.equal((await sua({ trangThai: 'da_duyet' })).status, 422, 'chưa xếp gian');
  assert.equal((await sua({ khu: 'BAC', gian: ['01'] })).status, 409, 'gian đã có người giữ');
  assert.equal((await sua({ trangThai: 'da_duyet', gian: ['Gỗ 3'], phanHoi: 'Mời nhận gian' })).body.trangThai, 'da_duyet');
  const tc = (await goi('POST', '/api/tra-cuu', { ma, dienThoai: m.dienThoai })).body;
  assert.equal(tc.phanHoi, 'Mời nhận gian');
  assert.ok(!('ghiChu' in tc));

  const x = await fetch(goc + '/api/admin/excel', { headers: { cookie } });
  const buf = Buffer.from(await x.arrayBuffer());
  assert.equal(buf.subarray(0, 2).toString(), 'PK');
  assert.ok(buf.includes('=1+1 &lt;Quán&gt;') && buf.includes(m.dienThoai));

  assert.equal((await sua({ trangThai: 'tu_choi' })).body.gian.length, 0);
  assert.ok(!('Gỗ 3' in (await goi('GET', '/api/hoi-cho')).body.daGiu));
});

test('hết hạn thì không nhận hồ sơ', async () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'hoi-cho-'));
  const s = taoUngDung({ config: { ...config, hanDangKy: '2020-01-01T00:00:00+07:00' }, dataDir: d, adminPassword: 'x' });
  const g = await mo(s);
  assert.equal((await goi('POST', '/api/dang-ky', mau(), { goc: g })).status, 403);
  s.closeAllConnections(); s.close();
});

test('không phục vụ tệp ngoài thư mục public', async () => {
  assert.equal((await fetch(goc + '/config.json')).status, 404);
  assert.equal((await fetch(goc + '/..%2fserver.js')).status, 404);
});

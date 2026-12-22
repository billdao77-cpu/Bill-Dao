// Chạy: node --test   (cần PHP trên máy). Đặt TEST_CSDL, TEST_TK, TEST_MK để thử với MySQL.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const WEB = new URL('../web', import.meta.url).pathname;
const config = JSON.parse(fs.readFileSync(path.join(WEB, 'config.json')));
const MK = 'bi-mat-thu-nghiem';
const goc = 'http://127.0.0.1:3998/';
let dir, server, cookie = '';

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hoi-cho-'));
  fs.cpSync(WEB, dir, { recursive: true, filter: (f) => !/khoa.*\.php$|\.db/.test(f) });
  const { TEST_CSDL: csdl = '', TEST_TK: tk = '', TEST_MK: mk = '' } = process.env;
  fs.writeFileSync(dir + '/rieng/cai-dat.php', `<?php return ['matKhau' => '${MK}', 'csdl' => '${csdl}', 'csdlTaiKhoan' => '${tk}', 'csdlMatKhau' => '${mk}'];`);
  server = spawn('php', ['-S', '127.0.0.1:3998', '-t', dir], { env: { ...process.env, PHP_CLI_SERVER_WORKERS: '8' }, stdio: 'ignore', detached: true });
  for (let i = 0; i < 50; i++) { try { await fetch(goc + 'style.css'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
});
after(() => { process.kill(-server.pid); fs.rmSync(dir, { recursive: true }); });

const goi = async (viec, body) => {
  const r = await fetch(goc + 'api.php?viec=' + viec, { method: body ? 'POST' : 'GET', headers: { ...(body && { 'Content-Type': 'application/json' }), cookie }, body: body && JSON.stringify(body) });
  return { status: r.status, headers: r.headers, body: await r.json() };
};
let so = 10000000;
const mau = (x = {}) => ({ tenDonVi: 'HTX Thử Nghiệm', loaiHinh: 'Hợp tác xã', nguoiLienHe: 'Người Thử', dienThoai: '09' + so++, diaChi: 'Phố Hiến', sanPham: 'Long nhãn', dungLua: 'Không', nganhHang: 'Khác', khu: 'BAC', gian: [], soLuong: 1, dongY: true, ...x });



test('đăng ký rồi tra cứu; sai số điện thoại thì không thấy', async () => {
  const m = mau({ gian: ['02', '01'] });
  const r = await goi('dang-ky', m);
  assert.equal(r.status, 200);
  assert.deepEqual(r.body.gian, ['01', '02']);
  assert.equal(r.body.soLuong, 2);
  assert.equal((await goi('tra-cuu', { ma: r.body.ma.toLowerCase(), dienThoai: m.dienThoai })).body.trangThai, 'cho_duyet');
  assert.equal((await goi('tra-cuu', { ma: r.body.ma, dienThoai: '0900000000' })).status, 404);
  assert.equal((await goi('hoi-cho')).body.daGiu['01'], 'cho_duyet');
});

test('nhiều đơn vị cùng giành một gian: chỉ một đơn vị được', async () => {
  const kq = await Promise.all(Array.from({ length: 6 }, () => goi('dang-ky', mau({ gian: ['05', '06'] }))));
  assert.deepEqual(kq.map((r) => r.status).sort(), [200, 409, 409, 409, 409, 409]);
});

test('từ chối dữ liệu sai', async () => {
  const r = await goi('dang-ky', { khu: 'BAC', gian: ['21'] });
  assert.equal(r.status, 422);
  for (const k of ['tenDonVi', 'dienThoai', 'loaiHinh', 'dungLua', 'nganhHang', 'gian', 'dongY']) assert.ok(r.body.errors[k], k);
  assert.equal((await goi('dang-ky', mau({ gian: ['99'] }))).status, 422);
  assert.equal((await goi('dang-ky', mau({ soLuong: 5 }))).status, 422);
});

test('sơ đồ đúng bản vẽ MB-01: 40 gian, 8 gian gỗ, 1 khu thắng cố', async () => {
  const d = config.khu.flatMap((k) => k.hang.flatMap((h) => h.gian));
  assert.equal(new Set(d).size, 49);
  assert.equal(d.length, 49);
  assert.equal((await goi('dang-ky', mau({ khu: 'TC', soLuong: 2 }))).status, 422);
});

test('một số điện thoại không gom quá số gian tối đa', async () => {
  const dienThoai = '0388888888';
  assert.equal((await goi('dang-ky', mau({ dienThoai, soLuong: 3 }))).status, 200);
  assert.equal((await goi('dang-ky', mau({ dienThoai, soLuong: 2 }))).status, 422);
});

test('quản trị: phân quyền, duyệt, trả gian, xuất Excel', async () => {
  assert.equal((await goi('admin-ho-so')).status, 401);
  assert.equal((await goi('admin-excel')).status, 401);
  assert.equal((await goi('admin-cap-nhat', { id: 1, trangThai: 'da_duyet' })).status, 401);
  assert.equal((await goi('dang-nhap', { matKhau: 'sai' })).status, 401);
  cookie = (await goi('dang-nhap', { matKhau: MK })).headers.get('set-cookie').split(';')[0];

  const m = mau({ khu: 'GO', tenDonVi: '=1+1 <Quán>' });
  const { ma } = (await goi('dang-ky', m)).body;
  const { id } = (await goi('admin-ho-so')).body.find((r) => r.ma === ma);
  const sua = (b) => goi('admin-cap-nhat', { ...b, id });
  assert.equal((await sua({ trangThai: 'da_duyet' })).status, 422, 'chưa xếp gian');
  assert.equal((await sua({ khu: 'BAC', gian: ['01'] })).status, 409, 'gian đã có người giữ');
  assert.equal((await sua({ trangThai: 'da_duyet', gian: ['Gỗ 3'], phanHoi: 'Mời nhận gian' })).body.trangThai, 'da_duyet');
  const tc = (await goi('tra-cuu', { ma, dienThoai: m.dienThoai })).body;
  assert.equal(tc.phanHoi, 'Mời nhận gian');
  assert.ok(!('ghiChu' in tc));

  const x = await fetch(goc + 'api.php?viec=admin-excel', { headers: { cookie } });
  const buf = Buffer.from(await x.arrayBuffer());
  assert.equal(buf.subarray(0, 2).toString(), 'PK');
  assert.ok(buf.includes('=1+1 &lt;Quán&gt;') && buf.includes(m.dienThoai));

  assert.equal((await sua({ trangThai: 'tu_choi' })).body.gian.length, 0);
  assert.ok(!('Gỗ 3' in (await goi('hoi-cho')).body.daGiu));
});

test('số điện thoại viết nhiều kiểu vẫn nhận ra', async () => {
  const { ma } = (await goi('dang-ky', mau({ dienThoai: '+84 912.345.678' }))).body;
  assert.equal((await goi('tra-cuu', { ma, dienThoai: '0912 345 678' })).status, 200);
  assert.equal((await goi('dang-ky', mau({ dienThoai: '12345' }))).status, 422);
});

test('cookie giả và đăng xuất', async () => {
  const that = cookie;
  cookie = 'hcx27=9999999999.abc';
  assert.equal((await goi('admin-ho-so')).status, 401);
  cookie = '';
  assert.equal((await goi('admin-ho-so')).status, 401);
  cookie = that;
  assert.equal((await goi('admin-ho-so')).status, 200);
});

test('tệp dữ liệu có tên ngẫu nhiên, khóa không lộ', async () => {
  assert.equal(await (await fetch(goc + 'rieng/khoa.php')).text(), '');
  assert.equal(await (await fetch(goc + 'rieng/cai-dat.php')).text(), '');
  if (!process.env.TEST_CSDL) assert.match(fs.readdirSync(dir + '/rieng').join(), /dang-ky-[0-9a-f]{32}\.db/);
});

test('hết hạn thì không nhận hồ sơ', async () => {
  fs.writeFileSync(dir + '/config.json', JSON.stringify({ ...config, hanDangKy: '2020-01-01T00:00:00+07:00' }));
  assert.equal((await goi('dang-ky', mau())).status, 403);
  assert.equal((await goi('hoi-cho')).body.dangMo, false);
});

test('chặn dò mật khẩu', async () => {
  let r;
  for (let i = 0; i < 12; i++) r = await goi('dang-nhap', { matKhau: 'sai' });
  assert.equal(r.status, 429);
});

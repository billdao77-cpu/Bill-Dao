import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { kiemTra, chuanSdt, dsGian, LOAI_HINH } from './lib/validate.js';
import { xlsx } from './lib/xlsx.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const TRANG_THAI = { cho_duyet: 'Chờ duyệt', da_duyet: 'Đã duyệt', tu_choi: 'Từ chối', da_huy: 'Đã hủy' };
const GIU_CHO = ['cho_duyet', 'da_duyet'];
const COT = ['tenDonVi', 'loaiHinh', 'maSoThue', 'nguoiLienHe', 'dienThoai', 'email', 'diaChi', 'khu', 'soLuong', 'sanPham', 'giayAttp', 'congSuat', 'dungLua', 'loaiKiot', 'yeuCau'];
const PHIEN_MS = 12 * 3600e3;
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

class Loi extends Error {
  constructor(status, message, extra) { super(message); this.status = status; this.extra = extra; }
}

function moDb(file) {
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS ho_so (
      id INTEGER PRIMARY KEY, ma TEXT NOT NULL UNIQUE,
      tenDonVi TEXT NOT NULL, loaiHinh TEXT NOT NULL, maSoThue TEXT NOT NULL,
      nguoiLienHe TEXT NOT NULL, dienThoai TEXT NOT NULL, email TEXT NOT NULL, diaChi TEXT NOT NULL,
      khu TEXT NOT NULL, soLuong INTEGER NOT NULL, sanPham TEXT NOT NULL, giayAttp TEXT NOT NULL,
      congSuat INTEGER NOT NULL, dungLua TEXT NOT NULL, loaiKiot TEXT NOT NULL, yeuCau TEXT NOT NULL,
      trangThai TEXT NOT NULL DEFAULT 'cho_duyet', daNopPhi INTEGER NOT NULL DEFAULT 0,
      phanHoi TEXT NOT NULL DEFAULT '', ghiChu TEXT NOT NULL DEFAULT '',
      taoLuc TEXT NOT NULL, suaLuc TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS ho_so_sdt ON ho_so (dienThoai);
    CREATE TABLE IF NOT EXISTS gian (
      so TEXT PRIMARY KEY, -- khóa chính bảo đảm một gian chỉ thuộc một hồ sơ
      hoSo INTEGER NOT NULL REFERENCES ho_so (id) ON DELETE CASCADE
    );`);
  return db;
}

function matKhau(dataDir) {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  const f = path.join(dataDir, 'mat-khau-quan-tri.txt');
  if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(9).toString('base64url') + '\n', { mode: 0o600 });
  return fs.readFileSync(f, 'utf8').trim();
}

export function taoUngDung({ config, dataDir, adminPassword, trustProxy = false }) {
  fs.mkdirSync(dataDir, { recursive: true });
  const db = moDb(path.join(dataDir, 'dang-ky.db'));
  const matKhauAdmin = adminPassword ?? matKhau(dataDir);
  const phien = new Map();
  const dem = new Map();

  const han = config.hanDangKy ? Date.parse(config.hanDangKy) : null;
  if (Number.isNaN(han)) throw new Error('config.json: hanDangKy phải có dạng 2027-01-20T17:00:00+07:00');
  const dangMo = () => config.moDangKy && (han === null || Date.now() < han);

  const giaoDich = (fn) => {
    db.exec('BEGIN IMMEDIATE');
    try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
  };
  const gianCua = (id) => db.prepare('SELECT so FROM gian WHERE hoSo = ? ORDER BY so').all(id).map((r) => r.so);
  const phiCua = (r) => {
    const phi = config.khu.find((k) => k.ma === r.khu)?.tienDichVu;
    return phi == null ? null : phi * r.soLuong;
  };
  const dayDu = (r) => ({ ...r, daNopPhi: !!r.daNopPhi, gian: gianCua(r.id), phi: phiCua(r) });

  function ganGian(id, ds) {
    db.prepare('DELETE FROM gian WHERE hoSo = ?').run(id);
    const daCo = ds.filter((so) => db.prepare('SELECT 1 FROM gian WHERE so = ?').get(so));
    if (daCo.length) throw new Loi(409, `Gian ${daCo.join(', ')} vừa có đơn vị khác giữ. Vui lòng chọn gian khác.`, { gian: daCo });
    const them = db.prepare('INSERT INTO gian (so, hoSo) VALUES (?, ?)');
    for (const so of ds) them.run(so, id);
  }

  function gioiHan(req, nhom, toiDa, ms) {
    const ip = (trustProxy && req.headers['x-forwarded-for']?.split(',').at(-1).trim()) || req.socket.remoteAddress;
    const now = Date.now(), k = nhom + '|' + ip;
    if (dem.size > 10000) for (const [x, v] of dem) if (v.het < now) dem.delete(x);
    let v = dem.get(k);
    if (!v || v.het < now) dem.set(k, (v = { n: 0, het: now + ms }));
    if (++v.n > toiDa) throw new Loi(429, 'Bạn thao tác quá nhiều lần. Vui lòng thử lại sau ít phút.');
    return () => { v.n--; };
  }

  const token = (req) => /(?:^|;\s*)phien=([\w-]+)/.exec(req.headers.cookie ?? '')?.[1];
  function canAdmin(req) {
    const het = phien.get(token(req));
    if (!het || het < Date.now()) throw new Loi(401, 'Vui lòng đăng nhập.');
  }

  function taoHoSo(req) {
    const xong = gioiHan(req, 'dang-ky', 30, 3600e3);
    if (!dangMo()) throw new Loi(403, 'Đã đóng nhận đăng ký.');
    const { data, errors } = kiemTra(config, req.body);
    if (req.body.dongY !== true) errors.dongY = 'Cần đồng ý để Ban Tổ chức xử lý hồ sơ.';
    if (Object.keys(errors).length) { xong(); throw new Loi(422, 'Vui lòng kiểm tra lại các mục được đánh dấu.', { errors }); }
    return giaoDich(() => {
      const { n } = db.prepare(`SELECT COALESCE(SUM(soLuong), 0) n FROM ho_so WHERE dienThoai = ? AND trangThai IN ('cho_duyet','da_duyet')`).get(data.dienThoai);
      if (n + data.soLuong > config.soGianToiDa)
        throw new Loi(422, `Số điện thoại này sẽ vượt mức ${config.soGianToiDa} gian cho mỗi đơn vị.`, { errors: { dienThoai: `Đã đăng ký ${n} gian, tối đa ${config.soGianToiDa} gian.` } });
      const chu = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
      const ma = 'HY27-' + Array.from({ length: 7 }, () => chu[crypto.randomInt(chu.length)]).join('');
      const now = new Date().toISOString();
      const { lastInsertRowid: id } = db
        .prepare(`INSERT INTO ho_so (ma, taoLuc, suaLuc, ${COT.join(', ')}) VALUES (?, ?, ?, ${COT.map(() => '?').join(', ')})`)
        .run(ma, now, now, ...COT.map((c) => data[c]));
      ganGian(id, data.gian);
      return congKhai(db.prepare('SELECT * FROM ho_so WHERE id = ?').get(id));
    });
  }

  const congKhai = (r) => ({
    ma: r.ma, tenDonVi: r.tenDonVi, khu: r.khu, soLuong: r.soLuong, gian: gianCua(r.id), trangThai: r.trangThai,
    phanHoi: r.phanHoi, daNopPhi: !!r.daNopPhi, phi: phiCua(r), taoLuc: r.taoLuc,
  });

  function capNhat(req, id) {
    return giaoDich(() => {
      const cu = db.prepare('SELECT * FROM ho_so WHERE id = ?').get(id);
      if (!cu) throw new Loi(404, 'Không tìm thấy hồ sơ.');
      const moi = { ...dayDu(cu), ...req.body };
      if (!Object.hasOwn(TRANG_THAI, moi.trangThai)) throw new Loi(422, 'Trạng thái không hợp lệ.');
      const giu = GIU_CHO.includes(moi.trangThai);
      if (!giu) moi.gian = [];
      const { data, errors } = kiemTra(config, moi);
      for (const k of ['phanHoi', 'ghiChu'])
        if (typeof moi[k] !== 'string' || moi[k].length > 1000) errors[k] = 'Tối đa 1000 ký tự.';
      if (Object.keys(errors).length) throw new Loi(422, Object.values(errors).join(' '), { errors });
      if (moi.trangThai === 'da_duyet' && !data.gian.length) throw new Loi(422, 'Cần xếp số gian trước khi duyệt.');
      ganGian(id, data.gian);
      const cot = [...COT, 'trangThai', 'daNopPhi', 'phanHoi', 'ghiChu', 'suaLuc'];
      const v = { ...data, trangThai: moi.trangThai, daNopPhi: moi.daNopPhi === true ? 1 : 0, phanHoi: moi.phanHoi.trim(), ghiChu: moi.ghiChu.trim(), suaLuc: new Date().toISOString() };
      db.prepare(`UPDATE ho_so SET ${cot.map((c) => c + ' = ?').join(', ')} WHERE id = ?`).run(...cot.map((c) => v[c]), id);
      return dayDu(db.prepare('SELECT * FROM ho_so WHERE id = ?').get(id));
    });
  }

  function dangNhap(req, res) {
    const xong = gioiHan(req, 'dang-nhap', 10, 15 * 60e3);
    const bam = (s) => crypto.createHash('sha256').update(String(s)).digest();
    if (!crypto.timingSafeEqual(bam(req.body.matKhau), bam(matKhauAdmin))) throw new Loi(401, 'Mật khẩu chưa đúng.');
    xong();
    for (const [t, het] of phien) if (het < Date.now()) phien.delete(t);
    const t = crypto.randomBytes(24).toString('base64url');
    phien.set(t, Date.now() + PHIEN_MS);
    const https = trustProxy && req.headers['x-forwarded-proto'] === 'https';
    res.setHeader('Set-Cookie', `phien=${t}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${PHIEN_MS / 1000}${https ? '; Secure' : ''}`);
    return { ok: true };
  }

  function xuatExcel(res) {
    const gio = (s) => new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(s));
    const cot = [
      ['Mã hồ sơ', 15, (r) => r.ma], ['Trạng thái', 12, (r) => TRANG_THAI[r.trangThai]], ['Đơn vị', 34, (r) => r.tenDonVi],
      ['Loại hình', 18, (r) => r.loaiHinh], ['Mã số thuế', 16, (r) => r.maSoThue], ['Người liên hệ', 22, (r) => r.nguoiLienHe],
      ['Điện thoại', 14, (r) => r.dienThoai], ['Email', 26, (r) => r.email], ['Địa chỉ', 36, (r) => r.diaChi],
      ['Khu', 24, (r) => `${r.khu} - ${config.khu.find((k) => k.ma === r.khu)?.ten ?? ''}`], ['Số lượng gian', 13, (r) => r.soLuong],
      ['Số gian', 16, (r) => r.gian.join(', ')], ['Sản phẩm', 40, (r) => r.sanPham], ['Giấy ATTP', 18, (r) => r.giayAttp],
      ['Công suất điện (W)', 18, (r) => r.congSuat], ['Dùng lửa', 10, (r) => r.dungLua], ['Loại ki-ốt', 20, (r) => r.loaiKiot], ['Yêu cầu khác', 30, (r) => r.yeuCau], ['Tiền dịch vụ (đồng)', 14, (r) => r.phi ?? ''],
      ['Đã nộp tiền', 12, (r) => (r.daNopPhi ? 'Có' : 'Chưa')], ['Phản hồi', 30, (r) => r.phanHoi], ['Ghi chú nội bộ', 30, (r) => r.ghiChu],
      ['Gửi lúc', 18, (r) => gio(r.taoLuc)],
    ];
    const rows = db.prepare('SELECT * FROM ho_so ORDER BY id').all().map(dayDu);
    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="dang-ky-gian-hang-2027.xlsx"', 'Cache-Control': 'no-store',
    });
    res.end(xlsx('Đăng ký', cot.map(([ten, rong]) => ({ ten, rong })), rows.map((r) => cot.map(([, , f]) => f(r)))));
  }

  async function docBody(req) {
    if (!req.headers['content-type']?.startsWith('application/json')) throw new Loi(415, 'Yêu cầu phải là JSON.');
    const parts = []; let n = 0;
    for await (const c of req) { if ((n += c.length) > 32768) throw new Loi(413, 'Nội dung gửi lên quá dài.'); parts.push(c); }
    let v;
    try { v = JSON.parse(Buffer.concat(parts)); } catch { throw new Loi(400, 'Dữ liệu không đọc được.'); }
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Loi(400, 'Dữ liệu không đọc được.');
    return v;
  }

  async function api(req, res, url) {
    const viec = `${req.method} ${url}`;
    const id = /^\/api\/admin\/ho-so\/(\d+)$/.exec(url)?.[1];
    if (url.startsWith('/api/admin/') && url !== '/api/admin/dang-nhap') canAdmin(req);
    if (req.method === 'POST' || req.method === 'PATCH') req.body = await docBody(req);

    if (viec === 'GET /api/hoi-cho') {
      const daGiu = Object.fromEntries(db.prepare('SELECT g.so, h.trangThai FROM gian g JOIN ho_so h ON h.id = g.hoSo').all().map((r) => [r.so, r.trangThai]));
      return { ...config, dangMo: dangMo(), loaiHinh: LOAI_HINH, daGiu };
    }
    if (viec === 'POST /api/dang-ky') { res.statusCode = 201; return taoHoSo(req); }
    if (viec === 'POST /api/tra-cuu') {
      gioiHan(req, 'tra-cuu', 30, 15 * 60e3);
      const r = db.prepare('SELECT * FROM ho_so WHERE ma = ? AND dienThoai = ?').get(String(req.body.ma ?? '').trim().toUpperCase(), chuanSdt(req.body.dienThoai) ?? '');
      if (!r) throw new Loi(404, 'Không tìm thấy hồ sơ. Vui lòng kiểm tra lại mã và số điện thoại.');
      return congKhai(r);
    }
    if (viec === 'POST /api/admin/dang-nhap') return dangNhap(req, res);
    if (viec === 'POST /api/admin/dang-xuat') { phien.delete(token(req)); return { ok: true }; }
    if (viec === 'GET /api/admin/ho-so') return db.prepare('SELECT * FROM ho_so ORDER BY id DESC').all().map(dayDu);
    if (viec === 'GET /api/admin/excel') return xuatExcel(res);
    if (id && req.method === 'PATCH') return capNhat(req, Number(id));
    throw new Loi(404, 'Không tìm thấy.');
  }

  const tepTinh = new Map([['/', 'index.html'], ['/quan-tri', 'quan-tri.html']]);
  for (const f of fs.readdirSync(PUBLIC, { recursive: true })) if (MIME[path.extname(f)]) tepTinh.set('/' + f.split(path.sep).join('/'), f);

  const server = http.createServer(async (req, res) => {
    const url = req.url.split('?')[0];
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    try {
      if (url.startsWith('/api/')) {
        const kq = await api(req, res, url);
        if (!res.headersSent) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(kq));
        }
        return;
      }
      const f = tepTinh.get(url);
      if (!f || !['GET', 'HEAD'].includes(req.method)) throw new Loi(404, 'Không tìm thấy trang.');
      res.setHeader('Content-Type', MIME[path.extname(f)]);
      res.setHeader('Cache-Control', f.endsWith('.woff2') ? 'public, max-age=31536000' : 'no-cache');
      res.end(req.method === 'HEAD' ? undefined : fs.readFileSync(path.join(PUBLIC, f)));
    } catch (e) {
      if (!(e instanceof Loi)) console.error(e);
      if (res.headersSent) return res.destroy();
      res.statusCode = e instanceof Loi ? e.status : 500;
      if (res.statusCode === 413) res.setHeader('Connection', 'close');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ loi: e instanceof Loi ? e.message : 'Máy chủ gặp lỗi. Vui lòng thử lại.', ...e.extra }));
    }
  });
  server.on('close', () => db.close());
  return server;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
  const dataDir = process.env.DATA_DIR ?? path.join(ROOT, 'data');
  const port = Number(process.env.PORT ?? 3027);
  taoUngDung({ config, dataDir, trustProxy: process.env.TRUST_PROXY === '1' }).listen(port, () => {
    console.log(`Trang đăng ký:  http://localhost:${port}/  (${dsGian(config).length} gian)`);
    console.log(`Trang quản trị: http://localhost:${port}/quan-tri`);
    console.log(process.env.ADMIN_PASSWORD ? 'Mật khẩu quản trị: lấy từ biến ADMIN_PASSWORD' : `Mật khẩu quản trị: xem tệp ${path.join(dataDir, 'mat-khau-quan-tri.txt')}`);
  });
}

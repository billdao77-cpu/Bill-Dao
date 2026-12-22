import cfg from './cau-hinh.js';
import { esc, tien, gianKhu, khuCuaGian, nhan, docApi, kiemTra, soanGui } from './logic.js';

const $ = (id) => document.getElementById(id);
const NHAP = 'nhap-dang-ky-2027';
const form = $('form');
const DT = `<a href="tel:${cfg.dienThoai.replace(/\s/g, '')}">${esc(cfg.dienThoai)}</a>`;
let ds = null, chon = []; // ds: số liệu từ phần mềm Nam Hòa, null = chưa tải được

const khuCua = (ma) => cfg.khu.find((k) => k.ma === ma);
const giu = (so) => !ds?.conTrong.has(so);
const mo = () => cfg.moDangKy && !!ds;

function veThongTin() {
  const tong = cfg.khu.reduce((n, k) => n + gianKhu(k).length, 0);
  const muc = [['Thời gian', cfg.thoiGian], ['Địa điểm', cfg.diaDiem], ['Hạn đăng ký', cfg.moDangKy ? 'Đến khi hết gian' : 'Đã đóng'], ['Gian còn trống', ds ? `${ds.conTrong.size} / ${tong}` : 'Chưa tải được']];
  $('thongTin').innerHTML = muc.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  $('moTaSoDo').textContent = ds
    ? `Bấm vào số gian để chọn, tối đa ${cfg.soGianToiDa} gian trong cùng một khu. Nếu chưa muốn chọn vị trí, điền khu và số lượng ở phần dưới để Ban Tổ chức xếp. Mặt bằng là dự kiến, có thể điều chỉnh khi thi công.`
    : 'Chưa tải được số gian còn trống. Vui lòng tải lại trang hoặc gọi Ban Tổ chức.';
  form.hidden = !mo(); $('dong').hidden = mo();
}

const chuBd = (x, y, t, them = '') => `<text x="${x}" y="${y}" ${them}>${t}</text>`;
function veBanDo() {
  const nen = `<rect width="112" height="55" rx="12" fill="#f4efe6"/><rect x="4.2" y="4.5" width="103.6" height="46" rx="8" fill="#cfe6c4"/>
    <rect x="15" y="13" width="35" height="29" rx="1" class="san"/><rect x="59.5" y="17" width="29" height="21" rx="1" class="san"/>
    <rect x="6" y="21.5" width="5" height="12" fill="#c4161c"/><rect x="93" y="24.5" width="1" height="6" fill="#12408f"/><rect x="100" y="21.5" width="2" height="12" fill="#e08a12"/>
    <circle cx="56" cy="27.5" r="3" fill="#c4161c" stroke="#ffc83d" stroke-width=".4"/>
    ${chuBd(8.5, 27.5, 'Sân khấu', 'transform="rotate(-90 8.5 27.5)" fill="#fff" class="d"')}${chuBd(32, 27.5, 'Sân sinh hoạt chung', 'class="d"')}${chuBd(74, 27.5, 'Không gian trung tâm', 'class="d"')}
    ${chuBd(54.7, 32.2, 'Check-in 360')}${chuBd(93.5, 22.8, 'Photobooth')}${chuBd(101, 19.9, 'Cổng chính', 'class="d"')}${chuBd(35, 2.5, 'Vỉa hè')}${chuBd(35, 53, 'Vỉa hè')}${chuBd(77, 2.5, 'Mặt đường')}`;
  $('bando').innerHTML = nen + cfg.khu.map((k) => {
    const [x, y, w, h] = k.viTri, cao = h / k.hang.length;
    return k.hang.map((r, i) => r.gian.map((so, j) => {
      const rong = w / r.gian.length, tt = giu(so) ? 'giu' : chon.includes(so) ? 'chon' : 'trong';
      return `<g class="g ${tt}" data-so="${esc(so)}" style="--m:${esc(k.mau)}"><rect x="${x + j * rong + 0.1}" y="${y + i * cao + 0.1}" width="${rong - 0.2}" height="${cao - 0.2}" rx=".25"/>${chuBd(x + (j + 0.5) * rong, y + (i + 0.5) * cao, esc(nhan(so)), 'class="d"')}</g>`;
    }).join('')).join('');
  }).join('');
}

function veSoDo() {
  veBanDo();
  $('khu').innerHTML = cfg.khu.map((k) => `<div class="k" style="--m:${esc(k.mau)};--c:${Math.max(...k.hang.map((h) => h.gian.length))}"><header></header><h3>${esc(k.ten)}</h3>
    <p class="mo">${gianKhu(k).length > 1 ? `${gianKhu(k).length} gian, mỗi gian ` : ''}${esc(k.kichThuoc)}${ds?.gia[k.ma] ? `. Giá thuê ${tien(ds.gia[k.ma])}${gianKhu(k).length > 1 ? ' một gian' : ''}` : ''}</p>
    ${k.hang.map((h) => `<p class="mat">${esc(h.mat)}</p><div class="o" role="group" aria-label="${esc(k.ten)}, ${esc(h.mat)}">${h.gian.map((so) =>
      `<button type="button" data-so="${so}" aria-pressed="${chon.includes(so)}" ${giu(so) || !mo() ? 'disabled' : ''} aria-label="${esc(nhan(so))}${giu(so) ? ', đã có đơn vị giữ' : ''}">${esc(nhan(so))}</button>`).join('')}</div>`).join('')}</div>`).join('');
}

function tomTat(thongBao = '') {
  const khu = khuCua(form.khu.value), n = chon.length || Number(form.soLuong.value), gia = khu && ds?.gia[khu.ma];
  form.soLuong.disabled = chon.length > 0;
  if (chon.length) form.soLuong.value = chon.length;
  $('oAttp').hidden = !cfg.nganhThucPham.includes(form.nganhHang.value);
  $('tomGian').textContent = chon.length ? chon.map(nhan).join(', ') : khu ? `${khu.ten}, ${n} gian` : 'Chưa chọn';
  $('tomPhi').textContent = thongBao || (!khu ? 'Bấm vào sơ đồ hoặc chọn khu.' : (chon.length ? '' : 'Ban Tổ chức sẽ xếp vị trí. ') + (gia ? `Giá thuê: ${tien(gia * n)}.` : 'Giá thuê sẽ do Ban Tổ chức thông báo.'));
}

function chonGian(so) {
  let tb = '';
  const k = khuCuaGian(cfg, so);
  if (chon.includes(so)) chon = chon.filter((x) => x !== so);
  else {
    if (chon.length && khuCuaGian(cfg, chon[0]) !== k) { chon = []; tb = `Đã chuyển sang ${k.ten}.`; }
    if (chon.length >= cfg.soGianToiDa) tb = `Mỗi đơn vị chọn tối đa ${cfg.soGianToiDa} gian.`;
    else chon = [...chon, so].sort();
  }
  if (chon.length) form.khu.value = k.ma;
  document.querySelectorAll('button[data-so]').forEach((b) => b.setAttribute('aria-pressed', chon.includes(b.dataset.so)));
  veBanDo(); tomTat(tb); luuNhap();
}

const docForm = () => Object.fromEntries([...form.querySelectorAll('[name]')].map((o) => [o.name, o.type === 'checkbox' ? o.checked : o.value.normalize('NFC')]));
const luuNhap = () => { try { sessionStorage.setItem(NHAP, JSON.stringify({ ...docForm(), gian: chon })); } catch {} };
function moNhap() {
  try {
    const d = JSON.parse(sessionStorage.getItem(NHAP));
    if (!d) return;
    for (const o of form.querySelectorAll('[name]:not([type=checkbox])')) if (d[o.name]) o.value = d[o.name];
    chon = d.gian.filter((g) => !giu(g));
  } catch {}
}

function hienLoi(errors = {}) {
  let dau = null;
  for (const o of form.querySelectorAll('[name]')) {
    const e = errors[o.name] ?? '';
    let p = o.parentElement.querySelector('.loi');
    if (!p) { p = document.createElement('span'); p.className = 'loi'; p.id = o.id + '-loi'; o.parentElement.append(p); o.setAttribute('aria-describedby', p.id); }
    p.textContent = e; o.setAttribute('aria-invalid', String(!!e));
    if (e && !dau) dau = o;
  }
  return dau;
}

async function goiApi(url, opt) {
  let r;
  try { r = await fetch(url, opt); } catch { throw new Error('Mất kết nối mạng. Vui lòng kiểm tra mạng rồi thử lại.'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.message || 'Chưa gửi được. Vui lòng thử lại hoặc gọi Ban Tổ chức.');
  return d;
}

async function tai() {
  try { ds = docApi(cfg, await goiApi(`${cfg.api}?su_kien_id=${cfg.suKienId}`, { cache: 'no-store' })); }
  catch (e) { console.error(e); ds = null; }
}

function phieu(ma, b, khu) {
  const dong = [['Đơn vị', b.ten_don_vi], ['Khu', khu.ten], ['Gian mong muốn', chon.map(nhan).join(', ') || `${b.so_gian} gian, Ban Tổ chức xếp vị trí`], ['Người liên hệ', `${b.dai_dien}, ${b.dien_thoai}`]];
  $('phieu').innerHTML = `<h3>Đã nhận đăng ký. Hãy lưu lại mã này</h3><p class="ma">${esc(ma)}</p><dl>${dong.map(([a, c]) => `<dt>${a}</dt><dd>${esc(c)}</dd>`).join('')}</dl>
    <p>Ban Tổ chức sẽ gọi lại để xác nhận gian. Gian chỉ được giữ sau khi Ban Tổ chức xác nhận. Cần gấp, gọi ${DT}.</p>
    <div class="nuts"><button type="button" id="inPhieu">In phiếu</button><button type="button" class="vien" id="them">Đăng ký đơn vị khác</button></div>`;
  $('inPhieu').onclick = () => print();
  $('them').onclick = () => { $('phieu').hidden = true; form.hidden = !mo(); $('chon-gian').scrollIntoView(); };
  $('phieu').hidden = false;
}

form.addEventListener('input', (e) => {
  const l = $(e.target.id + '-loi');
  if (l) { l.textContent = ''; e.target.setAttribute('aria-invalid', 'false'); }
  if (e.target.name === 'khu' && chon.length && khuCuaGian(cfg, chon[0]).ma !== e.target.value) { chon = []; veSoDo(); }
  tomTat(); luuNhap();
});
for (const i of ['khu', 'bando']) $(i).addEventListener('click', (e) => { const b = e.target.closest('[data-so]'); if (b && mo() && !giu(b.dataset.so)) chonGian(b.dataset.so); });

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = docForm(), errors = kiemTra(cfg, f, chon), dau = hienLoi(errors);
  $('loiChung').textContent = dau ? 'Vui lòng kiểm tra lại các mục được đánh dấu.' : '';
  if (dau) return dau.focus();
  $('gui').disabled = true;
  try {
    // tải lại ngay trước khi gửi, để không chọn gian vừa có đơn vị giữ
    await tai();
    if (!ds) throw new Error('Chưa kết nối được phần mềm quản lý gian hàng. Vui lòng thử lại hoặc gọi Ban Tổ chức.');
    const mat = chon.filter(giu);
    if (mat.length) { chon = chon.filter((g) => !giu(g)); throw new Error(`Gian ${mat.map(nhan).join(', ')} vừa có đơn vị giữ. Vui lòng chọn gian khác rồi gửi lại.`); }
    const b = soanGui(cfg, f, chon, ds.idKhu);
    if (!b.khu_vuc_id) throw new Error('Khu này chưa nhận đăng ký trực tuyến. Vui lòng gọi Ban Tổ chức.');
    const r = await goiApi(cfg.api, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
    phieu(r.ma, b, khuCua(f.khu));
    form.reset(); chon = [];
    try { sessionStorage.removeItem(NHAP); } catch {}
    veSoDo(); tomTat(); form.hidden = true; $('phieu').focus(); $('phieu').scrollIntoView({ block: 'center' });
  } catch (l) { $('loiChung').textContent = l.message; if (ds) { veThongTin(); veSoDo(); tomTat(); } }
  finally { $('gui').disabled = false; }
});

const lc = (v) => v.map(([a, b]) => `<option value="${esc(a)}">${esc(b)}</option>`).join('');
form.loaiHinh.insertAdjacentHTML('beforeend', lc(cfg.loaiHinh.map((x) => [x, x])));
form.nganhHang.insertAdjacentHTML('beforeend', lc(cfg.nganhHang.map((x) => [x, x])));
form.khu.insertAdjacentHTML('beforeend', lc(cfg.khu.map((k) => [k.ma, k.ten])));
form.soLuong.innerHTML = Array.from({ length: cfg.soGianToiDa }, (_, i) => `<option>${i + 1}</option>`).join('');
$('goi').href = 'tel:' + cfg.dienThoai.replace(/\s/g, '');
$('lienHe').innerHTML = `Liên hệ đăng ký gian hàng: ${DT} (gọi hoặc Zalo)`;
await tai();
moNhap(); veThongTin(); veSoDo(); tomTat();

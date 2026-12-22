import { $, esc, tien, gio, goi, hienLoi, gianKhu, TRANG_THAI } from './chung.js';

const NHAP = 'nhap-dang-ky-2027';
const form = $('form');
let hc, chon = [];

const khuCua = (ma) => hc.khu.find((k) => k.ma === ma);
const khuCuaGian = (so) => hc.khu.find((k) => gianKhu(k).includes(so));
const chuaCo = 'Đang cập nhật';

function veThongTin() {
  const tong = hc.khu.reduce((n, k) => n + gianKhu(k).length, 0);
  const muc = [
    ['Thời gian', hc.thoiGian ?? chuaCo], ['Địa điểm', hc.diaDiem ?? chuaCo],
    ['Hạn đăng ký', hc.hanDangKy ? gio(hc.hanDangKy) : chuaCo], ['Gian còn trống', `${tong - Object.keys(hc.daGiu).length} / ${tong}`],
  ];
  $('thongTin').innerHTML = muc.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  $('moTaSoDo').textContent = `Bấm vào số gian để chọn, tối đa ${hc.soGianToiDa} gian trong cùng một khu. Nếu chưa muốn chọn vị trí, điền khu và số lượng ở phần dưới để Ban Tổ chức xếp.`
    + (hc.soDoDuKien ? ' Mặt bằng là dự kiến, có thể điều chỉnh khi thi công.' : '');
  const lh = [hc.donViToChuc && `Đơn vị tổ chức: ${esc(hc.donViToChuc)}`, hc.donViTiepNhan && `Tiếp nhận hồ sơ: ${esc(hc.donViTiepNhan)}`, hc.dienThoai && `Điện thoại: <a href="tel:${esc(hc.dienThoai.replace(/\s/g, ''))}">${esc(hc.dienThoai)}</a>`, hc.email && `Email: <a href="mailto:${esc(hc.email)}">${esc(hc.email)}</a>`].filter(Boolean);
  $('lienHe').innerHTML = lh.join('<br>') || 'Thông tin liên hệ Ban Tổ chức đang được cập nhật.';
  $('noiQuy').innerHTML = hc.noiQuy ? ` Tôi đã đọc và cam kết chấp hành <a href="${esc(hc.noiQuy)}" target="_blank" rel="noopener">nội quy hộ kinh doanh</a>.` : '';
  form.hidden = !hc.dangMo; $('dong').hidden = hc.dangMo;
}

const chuBd = (x, y, t, them = '') => `<text x="${x}" y="${y}" ${them}>${t}</text>`;
function veBanDo() {
  const nen = `<rect width="112" height="55" rx="12" fill="#f4efe6"/><rect x="4.2" y="4.5" width="103.6" height="46" rx="8" fill="#cfe6c4"/>
    <rect x="15" y="13" width="35" height="29" rx="1" class="san"/><rect x="59.5" y="17" width="29" height="21" rx="1" class="san"/>
    <rect x="6" y="21.5" width="5" height="12" fill="#c4161c"/><rect x="93" y="24.5" width="1" height="6" fill="#12408f"/><rect x="100" y="21.5" width="2" height="12" fill="#e08a12"/>
    <circle cx="56" cy="27.5" r="3" fill="#c4161c" stroke="#ffc83d" stroke-width=".4"/>
    ${chuBd(8.5, 27.5, 'Sân khấu', 'transform="rotate(-90 8.5 27.5)" fill="#fff" class="d"')}${chuBd(32, 27.5, 'Sân sinh hoạt chung', 'class="d"')}${chuBd(74, 27.5, 'Không gian trung tâm', 'class="d"')}
    ${chuBd(54.7, 32.2, 'Check-in 360')}${chuBd(93.5, 22.8, 'Photobooth')}${chuBd(101, 19.9, 'Cổng chính', 'class="d"')}${chuBd(35, 2.5, 'Vỉa hè')}${chuBd(35, 53, 'Vỉa hè')}${chuBd(77, 2.5, 'Mặt đường')}`;
  $('bando').innerHTML = nen + hc.khu.map((k) => {
    const [x, y, w, h] = k.viTri, cao = h / k.hang.length;
    return k.hang.map((r, i) => r.gian.map((so, j) => {
      const rong = w / r.gian.length, tt = hc.daGiu[so] ? 'giu' : chon.includes(so) ? 'chon' : 'trong';
      return `<g class="g ${tt}" data-so="${esc(so)}" style="--m:${esc(k.mau)}"><rect x="${x + j * rong + 0.1}" y="${y + i * cao + 0.1}" width="${rong - 0.2}" height="${cao - 0.2}" rx=".25"/>${chuBd(x + (j + 0.5) * rong, y + (i + 0.5) * cao, esc(so), 'class="d"')}</g>`;
    }).join('')).join('');
  }).join('');
}

function veSoDo() {
  veBanDo();
  $('khu').innerHTML = hc.khu.map((k) => `<div class="k" style="--m:${esc(k.mau)};--c:${Math.max(...k.hang.map((h) => h.gian.length))}"><header></header><h3>${esc(k.ten)}</h3>
    <p class="mo">${gianKhu(k).length > 1 ? `${gianKhu(k).length} gian, mỗi gian ` : ''}${esc(k.kichThuoc)}${k.tienDichVu != null ? `. Tiền dịch vụ ${tien(k.tienDichVu)} một gian` : ''}</p>
    ${k.hang.map((h) => `<p class="mat">${esc(h.mat)}</p><div class="o" role="group" aria-label="${esc(k.ten)}, ${esc(h.mat)}">${h.gian.map((so) => {
      const giu = hc.daGiu[so];
      return `<button type="button" data-so="${esc(so)}" aria-pressed="${chon.includes(so)}" ${giu || !hc.dangMo ? 'disabled' : ''} ${giu ? `aria-label="${esc(so)}, đã có đơn vị giữ"` : ''}>${esc(so)}</button>`;
    }).join('')}</div>`).join('')}</div>`).join('');
}

function tomTat(thongBao = '') {
  const khu = khuCua(form.khu.value), n = chon.length || Number(form.soLuong.value);
  form.soLuong.disabled = chon.length > 0;
  if (chon.length) form.soLuong.value = chon.length;
  $('oAttp').hidden = !hc.nganhThucPham.includes(form.nganhHang.value);
  $('tomGian').textContent = chon.length ? chon.join(', ') : khu ? `${khu.ten}, ${n} gian` : 'Chưa chọn';
  $('tomPhi').textContent = thongBao || (!khu ? 'Bấm vào sơ đồ hoặc chọn khu.' : (chon.length ? '' : 'Ban Tổ chức sẽ xếp vị trí. ') + (khu.tienDichVu != null ? `Tiền dịch vụ: ${tien(khu.tienDichVu * n)}.` : 'Tiền dịch vụ sẽ do Ban Tổ chức thông báo.'));
}

function chonGian(so) {
  let tb = '';
  if (chon.includes(so)) chon = chon.filter((x) => x !== so);
  else {
    if (chon.length && khuCuaGian(chon[0]) !== khuCuaGian(so)) { chon = []; tb = `Đã chuyển sang ${khuCuaGian(so).ten}.`; }
    if (chon.length >= hc.soGianToiDa) tb = `Mỗi đơn vị chọn tối đa ${hc.soGianToiDa} gian.`;
    else chon = [...chon, so].sort();
  }
  if (chon.length) form.khu.value = khuCuaGian(chon[0]).ma;
  document.querySelectorAll('button[data-so]').forEach((b) => b.setAttribute('aria-pressed', chon.includes(b.dataset.so)));
  veBanDo();
  tomTat(tb); luuNhap();
}

function docForm() {
  const d = Object.fromEntries([...form.querySelectorAll('[name]')].map((o) => [o.name, o.type === 'checkbox' ? o.checked : o.value]));
  if (!hc.nganhThucPham.includes(d.nganhHang)) d.giayAttp = '';
  return { ...d, gian: chon };
}
const luuNhap = () => { try { sessionStorage.setItem(NHAP, JSON.stringify({ ...docForm(), dongY: false })); } catch {} };
function moNhap() {
  try {
    const d = JSON.parse(sessionStorage.getItem(NHAP));
    if (!d) return;
    for (const o of form.querySelectorAll('[name]:not([type=checkbox])')) if (d[o.name]) o.value = d[o.name];
    chon = d.gian.filter((g) => !hc.daGiu[g] && khuCuaGian(g));
  } catch {}
}

function phieu(o, r, tieuDe) {
  const k = khuCua(r.khu);
  const dong = [
    ['Đơn vị', r.tenDonVi], ['Trạng thái', TRANG_THAI[r.trangThai]], ['Khu', k?.ten ?? r.khu],
    ['Gian', r.gian.join(', ') || `${r.soLuong} gian${['cho_duyet', 'da_duyet'].includes(r.trangThai) ? ', chờ Ban Tổ chức xếp vị trí' : ''}`],
    ['Tiền dịch vụ', r.phi == null ? 'Ban Tổ chức sẽ thông báo' : `${tien(r.phi)} (${r.daNopPhi ? 'đã nộp' : 'chưa ghi nhận nộp'})`],
    r.phanHoi && ['Phản hồi', r.phanHoi], ['Gửi lúc', gio(r.taoLuc)],
  ].filter(Boolean);
  o.innerHTML = `<h3>${tieuDe}</h3><p class="ma">${esc(r.ma)}</p><dl>${dong.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`;
  o.hidden = false;
}

async function taiLai() { hc = await goi('GET', '/api/hoi-cho'); veThongTin(); veSoDo(); }

form.addEventListener('input', (e) => {
  const l = $(e.target.id + '-loi');
  if (l) { l.textContent = ''; e.target.setAttribute('aria-invalid', 'false'); }
  if (e.target.name === 'khu' && chon.length && khuCuaGian(chon[0]).ma !== e.target.value) { chon = []; veSoDo(); }
  tomTat(); luuNhap();
});
for (const i of ['khu', 'bando']) $(i).addEventListener('click', (e) => { const b = e.target.closest('[data-so]'); if (b && hc.dangMo && !hc.daGiu[b.dataset.so]) chonGian(b.dataset.so); });

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  $('gui').disabled = true; $('loiChung').textContent = ''; hienLoi(form);
  try {
    const r = await goi('POST', '/api/dang-ky', docForm());
    try { sessionStorage.removeItem(NHAP); } catch {}
    phieu($('phieu'), r, 'Đã nhận hồ sơ. Hãy lưu mã này để tra cứu kết quả');
    $('phieu').insertAdjacentHTML('beforeend', '<div class="nuts"><button type="button" id="inPhieu">In phiếu</button><button type="button" class="vien" id="them">Đăng ký đơn vị khác</button></div>');
    $('inPhieu').onclick = () => print();
    $('them').onclick = () => { $('phieu').hidden = true; form.hidden = !hc.dangMo; $('chon-gian').scrollIntoView(); };
    form.reset(); chon = [];
    await taiLai().catch(() => {});
    tomTat(); form.hidden = true; $('phieu').focus(); $('phieu').scrollIntoView({ block: 'center' });
  } catch (l) {
    $('loiChung').textContent = l.message;
    hienLoi(form, l.errors)?.focus();
    if (l.status === 409 || l.status === 403) {
      chon = chon.filter((g) => !l.gian?.includes(g));
      await taiLai().catch(() => {}); tomTat();
    }
  } finally { $('gui').disabled = false; }
});

$('formTc').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('loiTc').textContent = ''; $('phieuTc').hidden = true;
  try { phieu($('phieuTc'), await goi('POST', '/api/tra-cuu', { ma: $('tcMa').value, dienThoai: $('tcSdt').value }), 'Kết quả hồ sơ'); }
  catch (l) { $('loiTc').textContent = l.message; }
});

try {
  hc = await goi('GET', '/api/hoi-cho');
  form.loaiHinh.insertAdjacentHTML('beforeend', hc.loaiHinh.map((x) => `<option>${esc(x)}</option>`).join(''));
  form.khu.insertAdjacentHTML('beforeend', hc.khu.map((k) => `<option value="${esc(k.ma)}">${esc(k.ten)}</option>`).join(''));
  form.nganhHang.insertAdjacentHTML('beforeend', hc.nganhHang.map((x) => `<option>${esc(x)}</option>`).join(''));
  form.soLuong.innerHTML = Array.from({ length: hc.soGianToiDa }, (_, i) => `<option>${i + 1}</option>`).join('');
  moNhap(); veThongTin(); veSoDo(); tomTat();
} catch (l) { $('moTaSoDo').textContent = l.message; form.hidden = true; }

import { $, esc, tien, gio, goi, hienLoi, TRANG_THAI } from './chung.js';

const NHAP = 'nhap-dang-ky-2027';
const form = $('form');
let hc, chon = [];

const khuCua = (ma) => hc.khu.find((k) => k.ma === ma);
const chuaCo = 'Đang cập nhật';

function veThongTin() {
  const tong = hc.khu.reduce((n, k) => n + k.soGian, 0);
  const muc = [
    ['Thời gian', hc.thoiGian ?? chuaCo], ['Địa điểm', hc.diaDiem ?? chuaCo],
    ['Hạn đăng ký', hc.hanDangKy ? gio(hc.hanDangKy) : chuaCo], ['Gian còn trống', `${tong - Object.keys(hc.daGiu).length} / ${tong}`],
  ];
  $('thongTin').innerHTML = muc.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  $('moTaSoDo').textContent = `Bấm vào số gian để chọn, tối đa ${hc.soGianToiDa} gian trong cùng một khu. Nếu chưa muốn chọn vị trí, điền khu và số lượng ở phần dưới để Ban Tổ chức xếp.`
    + (hc.kichThuocGian ? ` Kích thước mỗi gian: ${hc.kichThuocGian}.` : '') + (hc.soDoDuKien ? ' Sơ đồ và số lượng gian là dự kiến.' : '');
  const lh = [hc.donViToChuc && `Đơn vị tổ chức: ${esc(hc.donViToChuc)}`, hc.donViTiepNhan && `Tiếp nhận hồ sơ: ${esc(hc.donViTiepNhan)}`, hc.dienThoai && `Điện thoại: <a href="tel:${esc(hc.dienThoai.replace(/\s/g, ''))}">${esc(hc.dienThoai)}</a>`, hc.email && `Email: <a href="mailto:${esc(hc.email)}">${esc(hc.email)}</a>`].filter(Boolean);
  $('lienHe').innerHTML = lh.join('<br>') || 'Thông tin liên hệ Ban Tổ chức đang được cập nhật.';
  $('noiQuy').innerHTML = hc.noiQuy ? ` Tôi đã đọc và cam kết chấp hành <a href="${esc(hc.noiQuy)}" target="_blank" rel="noopener">nội quy hộ kinh doanh</a>.` : '';
  form.hidden = !hc.dangMo; $('dong').hidden = hc.dangMo;
}

function veSoDo() {
  $('khu').innerHTML = hc.khu.map((k) => `<div class="k" style="--m:${esc(k.mau)}"><header></header><h3>${esc(k.ma)}. ${esc(k.ten)}</h3>
    <p class="mo">${esc(k.moTa)}${k.tienDichVu != null ? `. Tiền dịch vụ ${tien(k.tienDichVu)} một gian` : ''}</p>
    <div class="o" role="group" aria-label="Khu ${esc(k.ma)}">${Array.from({ length: k.soGian }, (_, i) => {
      const so = k.ma + String(i + 1).padStart(2, '0'), giu = hc.daGiu[so];
      return `<button type="button" data-so="${so}" aria-pressed="${chon.includes(so)}" ${giu || !hc.dangMo ? 'disabled' : ''} ${giu ? `aria-label="${so}, đã có đơn vị giữ"` : ''}>${so}</button>`;
    }).join('')}</div></div>`).join('');
}

function tomTat(thongBao = '') {
  const khu = khuCua(form.khu.value), n = chon.length || Number(form.soLuong.value);
  form.soLuong.disabled = chon.length > 0;
  if (chon.length) form.soLuong.value = chon.length;
  $('oAttp').hidden = !khu?.thucPham;
  $('tomGian').textContent = chon.length ? chon.join(', ') : khu ? `Khu ${khu.ma}, ${n} gian` : 'Chưa chọn';
  $('tomPhi').textContent = thongBao || (!khu ? 'Bấm vào sơ đồ hoặc chọn khu.' : (chon.length ? '' : 'Ban Tổ chức sẽ xếp vị trí. ') + (khu.tienDichVu != null ? `Tiền dịch vụ: ${tien(khu.tienDichVu * n)}.` : 'Tiền dịch vụ sẽ do Ban Tổ chức thông báo.'));
}

function chonGian(so) {
  let tb = '';
  if (chon.includes(so)) chon = chon.filter((x) => x !== so);
  else {
    if (chon.length && chon[0][0] !== so[0]) { chon = []; tb = `Đã chuyển sang khu ${so[0]}.`; }
    if (chon.length >= hc.soGianToiDa) tb = `Mỗi đơn vị chọn tối đa ${hc.soGianToiDa} gian.`;
    else chon = [...chon, so].sort();
  }
  if (chon.length) form.khu.value = chon[0][0];
  document.querySelectorAll('[data-so]').forEach((b) => b.setAttribute('aria-pressed', chon.includes(b.dataset.so)));
  tomTat(tb); luuNhap();
}

function docForm() {
  const d = Object.fromEntries([...form.querySelectorAll('[name]')].map((o) => [o.name, o.type === 'checkbox' ? o.checked : o.value]));
  if (!khuCua(d.khu)?.thucPham) d.giayAttp = '';
  return { ...d, gian: chon };
}
const luuNhap = () => { try { sessionStorage.setItem(NHAP, JSON.stringify({ ...docForm(), dongY: false })); } catch {} };
function moNhap() {
  try {
    const d = JSON.parse(sessionStorage.getItem(NHAP));
    if (!d) return;
    for (const o of form.querySelectorAll('[name]:not([type=checkbox])')) if (d[o.name]) o.value = d[o.name];
    chon = d.gian.filter((g) => !hc.daGiu[g] && khuCua(g[0]));
  } catch {}
}

function phieu(o, r, tieuDe) {
  const k = khuCua(r.khu);
  const dong = [
    ['Đơn vị', r.tenDonVi], ['Trạng thái', TRANG_THAI[r.trangThai]], ['Khu', `${r.khu}. ${k?.ten ?? ''}`],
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
  if (e.target.name === 'khu' && chon.length && chon[0][0] !== e.target.value) { chon = []; veSoDo(); }
  tomTat(); luuNhap();
});
$('khu').addEventListener('click', (e) => { const b = e.target.closest('[data-so]'); if (b) chonGian(b.dataset.so); });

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
  form.khu.insertAdjacentHTML('beforeend', hc.khu.map((k) => `<option value="${esc(k.ma)}">${esc(k.ma)}. ${esc(k.ten)}</option>`).join(''));
  form.loaiKiot.insertAdjacentHTML('beforeend', hc.loaiKiot.map((x) => `<option>${esc(x)}</option>`).join(''));
  form.soLuong.innerHTML = Array.from({ length: hc.soGianToiDa }, (_, i) => `<option>${i + 1}</option>`).join('');
  moNhap(); veThongTin(); veSoDo(); tomTat();
} catch (l) { $('moTaSoDo').textContent = l.message; form.hidden = true; }

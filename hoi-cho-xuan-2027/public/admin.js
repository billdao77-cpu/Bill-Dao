import { $, esc, tien, gio, goi, hienLoi, gianKhu, TRANG_THAI } from './chung.js';

let hc, ds = [], dang;
const khong = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const lc = (v, chon) => v.map(([a, b]) => `<option value="${esc(a)}" ${a === chon ? 'selected' : ''}>${esc(b)}</option>`).join('');

function ve() {
  const n = (t) => ds.filter((r) => r.trangThai === t).length;
  const tong = hc.khu.reduce((s, k) => s + gianKhu(k).length, 0), giu = ds.reduce((s, r) => s + r.gian.length, 0);
  $('so').innerHTML = [[n('cho_duyet'), 'hồ sơ chờ duyệt'], [n('da_duyet'), 'hồ sơ đã duyệt'], [`${giu} / ${tong}`, 'gian đã có đơn vị giữ'], [ds.filter((r) => r.daNopPhi).length, 'hồ sơ đã nộp tiền dịch vụ']].map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join('');
  const q = khong($('tim').value.trim()), tt = $('locTt').value, kh = $('locKhu').value;
  const loc = ds.filter((r) => (!tt || r.trangThai === tt) && (!kh || r.khu === kh) && khong([r.tenDonVi, r.ma, r.dienThoai, r.nguoiLienHe, r.gian].join(' ')).includes(q));
  $('ds').innerHTML = loc.map((r) => `<tr><td><strong>${esc(r.tenDonVi)}</strong><br><span class="mo">${esc(r.ma)}</span></td><td>${esc(r.nguoiLienHe)}<br><a href="tel:${esc(r.dienThoai)}">${esc(r.dienThoai)}</a></td>
    <td>${esc(hc.khu.find((k) => k.ma === r.khu)?.ten ?? r.khu)}<br>${r.gian.join(', ') || `<span class="mo">${r.soLuong} gian, chưa xếp</span>`}</td><td>${r.daNopPhi ? 'Đã nộp' : 'Chưa nộp'}</td>
    <td><span class="tt ${r.trangThai}">${TRANG_THAI[r.trangThai]}</span></td><td>${gio(r.taoLuc)}</td><td><button data-id="${r.id}">Xem hồ sơ</button></td></tr>`).join('');
  $('rong').hidden = loc.length > 0;
  $('rong').textContent = ds.length ? 'Không có hồ sơ khớp bộ lọc.' : 'Chưa có hồ sơ nào. Hồ sơ gửi từ trang đăng ký sẽ hiện ở đây.';
}

async function tai() {
  try {
    [ds, hc] = await Promise.all([goi('GET', '/api/admin/ho-so'), goi('GET', '/api/hoi-cho')]);
    if ($('locKhu').options.length === 1) {
      $('locKhu').insertAdjacentHTML('beforeend', lc(hc.khu.map((k) => [k.ma, k.ten])));
      $('locTt').insertAdjacentHTML('beforeend', lc(Object.entries(TRANG_THAI)));
    }
    $('vao').hidden = true; $('trong').hidden = false; $('loiTai').textContent = ''; ve();
  } catch (e) {
    if (e.status === 401) { $('hop').close(); $('trong').hidden = true; $('vao').hidden = false; $('matKhau').focus(); }
    else { $('trong').hidden = false; $('loiTai').textContent = e.message; }
  }
}

function mo(r) {
  dang = r;
  const o = (k, ten, them = '') => `<label class="${them}">${ten}<input id="s-${k}" name="${k}" value="${esc(r[k])}"></label>`;
  const v = (k, ten) => `<label class="ca">${ten}<textarea id="s-${k}" name="${k}" maxlength="1000">${esc(r[k])}</textarea></label>`;
  $('sua').innerHTML = `<h2 id="hopTen">${esc(r.ma)}</h2><p class="mo">Gửi lúc ${gio(r.taoLuc)}${r.phi != null ? `. Tiền dịch vụ ${tien(r.phi)}` : ''}</p><div class="luoi">
    <h3>Duyệt và xếp gian</h3>
    <label>Trạng thái<select id="s-trangThai" name="trangThai">${lc(Object.entries(TRANG_THAI), r.trangThai)}</select></label>
    <label>Khu<select id="s-khu" name="khu">${lc(hc.khu.map((k) => [k.ma, k.ten]), r.khu)}</select></label>
    <label>Số gian, cách nhau bằng dấu phẩy<input id="s-gian" name="gian" value="${esc(r.gian.join(', '))}"></label>
    <label>Số lượng gian<input id="s-soLuong" name="soLuong" type="number" min="1" max="${hc.soGianToiDa}" value="${r.soLuong}"></label>
    <p class="ca mo" id="trongKhu"></p>
    <label class="ca hop"><input type="checkbox" id="s-daNopPhi" name="daNopPhi" ${r.daNopPhi ? 'checked' : ''}><span>Đã nộp tiền dịch vụ</span></label>
    ${v('phanHoi', 'Phản hồi cho đơn vị (hiện khi họ tra cứu)')}${v('ghiChu', 'Ghi chú nội bộ')}
    <h3>Thông tin đơn vị</h3>
    ${o('tenDonVi', 'Tên đơn vị', 'ca')}
    <label>Loại hình<select id="s-loaiHinh" name="loaiHinh">${lc(hc.loaiHinh.map((x) => [x, x]), r.loaiHinh)}</select></label>
    ${o('maSoThue', 'Mã số thuế')}${o('nguoiLienHe', 'Người liên hệ')}${o('dienThoai', 'Điện thoại')}${o('email', 'Email')}${o('diaChi', 'Địa chỉ')}${o('congSuat', 'Công suất điện, W')}${o('giayAttp', 'Giấy an toàn thực phẩm')}
    <label>Dùng lửa, gas, than<select id="s-dungLua" name="dungLua">${lc(['Không', 'Có'].map((x) => [x, x]), r.dungLua)}</select></label>
    <label>Ngành hàng<select id="s-nganhHang" name="nganhHang">${lc(hc.nganhHang.map((x) => [x, x]), r.nganhHang)}</select></label>
    ${v('sanPham', 'Sản phẩm trưng bày')}${v('yeuCau', 'Yêu cầu khác')}
    </div><p class="loi" id="loiSua" role="alert"></p><div class="nuts"><button id="luu">Lưu</button><button type="button" class="vien" id="dong">Đóng</button></div>`;
  $('dong').onclick = () => $('hop').close();
  $('s-khu').onchange = () => { $('s-gian').value = ''; trongKhu(); };
  trongKhu(); $('hop').showModal();
}
function trongKhu() {
  const k = hc.khu.find((x) => x.ma === $('s-khu').value);
  const t = (k ? gianKhu(k) : []).filter((g) => !hc.daGiu[g] || dang.gian.includes(g));
  $('trongKhu').textContent = `Xếp được trong khu này: ${t.join(', ') || 'không còn gian'}`;
}

$('sua').onsubmit = async (e) => {
  e.preventDefault();
  const f = $('sua'), b = Object.fromEntries([...f.querySelectorAll('[name]')].map((o) => [o.name, o.type === 'checkbox' ? o.checked : o.value]));
  const tatCa = hc.khu.flatMap(gianKhu);
  b.gian = b.gian.split(/[,;]+/).map((x) => x.trim()).filter(Boolean).map((x) => tatCa.find((g) => khong(g) === khong(x) || g === x.padStart(2, '0')) ?? x);
  $('luu').disabled = true; $('loiSua').textContent = ''; hienLoi(f);
  try { await goi('PATCH', '/api/admin/ho-so/' + dang.id, b); $('hop').close(); await tai(); }
  catch (l) {
    if (l.status === 401) return tai();
    hienLoi(f, l.errors)?.focus(); $('loiSua').textContent = l.message;
  } finally { if ($('luu')) $('luu').disabled = false; }
};
$('ds').onclick = (e) => { const b = e.target.closest('[data-id]'); if (b) mo(ds.find((r) => r.id === Number(b.dataset.id))); };
for (const i of ['tim', 'locTt', 'locKhu']) $(i).oninput = ve;
$('taiLai').onclick = tai;
$('ra').onclick = async () => { await goi('POST', '/api/admin/dang-xuat', {}).catch(() => {}); tai(); };
$('vao').onsubmit = async (e) => {
  e.preventDefault(); $('loiVao').textContent = '';
  try { await goi('POST', '/api/admin/dang-nhap', { matKhau: $('matKhau').value }); $('matKhau').value = ''; await tai(); }
  catch (l) { $('loiVao').textContent = l.message; }
};
tai();

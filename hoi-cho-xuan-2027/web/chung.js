export const $ = (id) => document.getElementById(id);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const tien = (n) => n.toLocaleString('vi-VN') + ' đồng';
export const gio = (s) => new Date(s).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' });
export const gianKhu = (k) => k.hang.flatMap((h) => h.gian);
export const TRANG_THAI = { cho_duyet: 'Chờ duyệt', da_duyet: 'Đã duyệt', tu_choi: 'Từ chối', da_huy: 'Đã hủy' };

/** Gọi api.php; có body thì gửi POST. */
export async function goi(viec, body) {
  let r;
  try {
    r = await fetch('api.php?viec=' + viec, { method: body ? 'POST' : 'GET', headers: body && { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body).normalize('NFC') });
  } catch { throw Object.assign(new Error('Không kết nối được máy chủ. Vui lòng kiểm tra mạng rồi thử lại.'), { status: 0 }); }
  const kq = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(kq.loi ?? 'Có lỗi xảy ra. Vui lòng thử lại.'), { status: r.status, ...kq });
  return kq;
}

/** Hiện lỗi dưới từng ô nhập; trả về ô lỗi đầu tiên. */
export function hienLoi(form, errors = {}) {
  let dau = null;
  for (const o of form.querySelectorAll('[name]')) {
    const e = errors[o.name] ?? '';
    let p = o.parentElement.querySelector('.loi');
    if (!p) { p = document.createElement('span'); p.className = 'loi'; p.id = o.id + '-loi'; o.parentElement.append(p); o.setAttribute('aria-describedby', p.id); }
    p.textContent = e;
    o.setAttribute('aria-invalid', String(!!e));
    if (e && !dau) dau = o;
  }
  return dau;
}

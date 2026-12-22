"""Mặt bằng 2D hội chợ xuân – A3 ngang, tỷ lệ 1:300 (1 m = 10/3 mm).
Dùng: python3 ve_mat_bang.py <thư mục font woff2> <ảnh sân khấu> <ảnh PTB> <ảnh 360> <ảnh cổng> <file svg xuất ra>
Gốc toạ độ (m): x = 0 mép ngoài vỉa hè phía Tây; y = 0 mép cỏ phía Bắc."""
import base64, sys
F, IMG_SK, IMG_PTB, IMG_360, IMG_CONG, OUT = sys.argv[1:7]
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
K = 10/3
X = lambda m: 23.333 + m*K
Y = lambda m: 57 + m*K
NAVY, BLUE, GOLD, GRASS, INK, DIM = '#0b2a6b', '#1f5fc4', '#f2b632', '#cfe8c6', '#14213d', '#3d4a63'
WOOD, WOODL, HOT, HOTL, RED = '#8a5a2b', '#f0dcc0', '#c2461e', '#fbdccb', '#c81e2b'
o = []
a = o.append

def rect(x, y, w, h, fill='none', st='none', sw=.25, r=0, extra=''):
    a(f'<rect x="{x:.3f}" y="{y:.3f}" width="{w:.3f}" height="{h:.3f}" rx="{r}" fill="{fill}" stroke="{st}" stroke-width="{sw}" {extra}/>')
def mrect(x, y, w, h, *p, **k): rect(X(x), Y(y), w*K, h*K, *p, **k)
def line(x1, y1, x2, y2, c=DIM, w=.2, extra=''):
    a(f'<line x1="{x1:.3f}" y1="{y1:.3f}" x2="{x2:.3f}" y2="{y2:.3f}" stroke="{c}" stroke-width="{w}" {extra}/>')
def text(x, y, s, size=3, c=INK, w=500, anc='middle', rot=0, extra=''):
    t = f'transform="rotate({rot} {x:.3f} {y:.3f})"' if rot else ''
    a(f'<text x="{x:.3f}" y="{y+size*.36:.3f}" font-size="{size}" fill="{c}" font-weight="{w}" text-anchor="{anc}" {t} {extra}>{s}</text>')
def tick(x, y): line(x-.8, y+.8, x+.8, y-.8, INK, .35)
def fm(v): return f'{v:g}'.replace('.', ',')
def dimh(xs, y, frm=None, labels=None):
    """chuỗi kích thước ngang; y theo mm trên giấy; frm: y (mm) bắt đầu đường gióng"""
    line(X(xs[0]), y, X(xs[-1]), y)
    for x in xs:
        tick(X(x), y)
        if frm: line(X(x), frm, X(x), y-1 if y > frm else y+1, DIM, .13)
    for i, (p, q) in enumerate(zip(xs, xs[1:])):
        text((X(p)+X(q))/2, y-2.1, labels[i] if labels else fm(q-p), 2.8, INK, 700)
def dimv(ys, x, frm=None, side=-1, labels=None):
    line(x, Y(ys[0]), x, Y(ys[-1]))
    for y in ys:
        tick(x, Y(y))
        if frm: line(frm, Y(y), x, Y(y), DIM, .13)
    for i, (p, q) in enumerate(zip(ys, ys[1:])):
        text(x+side*2.1, (Y(p)+Y(q))/2, labels[i] if labels else fm(q-p), 2.8, INK, 700, rot=-90)
def tri(cx, cy, d, c, s=1.1):
    """tam giác chỉ mặt mở gian hàng: d = -1 hướng Bắc, 1 hướng Nam"""
    a(f'<path d="M{cx-s} {cy-d*s*.5} L{cx+s} {cy-d*s*.5} L{cx} {cy+d*s*.7}Z" fill="{c}"/>')

fonts = ''
for w in (500, 700, 800):
    for sub, rng in (('vietnamese', 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'),
                     ('latin', 'U+0000-00FF,U+2000-206F,U+2212')):
        fonts += f"@font-face{{font-family:BVP;font-weight:{w};src:url(data:font/woff2;base64,{b64(f'{F}/be-vietnam-pro-{sub}-{w}-normal.woff2')});unicode-range:{rng}}}"
a('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="420mm" height="297mm" viewBox="0 0 420 297" font-family="BVP,sans-serif">')
a(f'<style>{fonts}</style><defs><marker id="m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 0 10 5 0 10z" fill="{BLUE}"/></marker>'
  '<clipPath id="pl"><rect x="8" y="30" width="404" height="205"/></clipPath></defs>')
rect(0, 0, 420, 297, '#fff')

# ---------- tiêu đề ----------
rect(8, 8, 404, 20, NAVY)
rect(8, 27.2, 404, .8, GOLD)
text(13, 13.8, 'HỘI CHỢ XUÂN - CHÀO NĂM MỚI 2027', 3.4, '#fff', 500, 'start')
text(13, 21, 'HƯNG YÊN BỪNG SÁNG KỶ NGUYÊN MỚI', 6, GOLD, 800, 'start')
text(407, 13.8, 'PHƯƠNG ÁN BỐ TRÍ', 3.4, '#fff', 500, 'end')
text(407, 21, 'MẶT BẰNG TỔNG THỂ 2D', 6, '#fff', 800, 'end')

rect(187, 10.5, 86, 14.2, 'none', GOLD, .5, r=2)
text(230, 14.3, 'THỜI GIAN DIỄN RA', 3, '#fff', 500)
text(230, 20.2, '26/12/2026 - 03/01/2027', 5.2, GOLD, 800)

# ---------- nền hiện trạng ----------
a('<g clip-path="url(#pl)">')
rect(8, 30, 404, 205, '#e9ebee')
for x, top in ((20.2, 1), (100, 1), (17, 0), (98, 0)):     # lối nối hiện trạng
    mrect(x-1.4, -9 if top else 50, 2.8, 5 if top else 5, '#fbfbfb', '#c4c8cf', .2)
a('</g>')
rect(8, 30, 404, 205, 'none', '#9aa3b2', .25)
mrect(0, -4.5, 112, 55, '#f7f7f5', INK, .45, r=12.3*K)     # vỉa hè
mrect(4.2, 0, 103.6, 46, GRASS, '#5d8f55', .35, r=8*K)       # thảm cỏ

# ---------- phân khu chung ----------
mrect(15, 8.5, 35, 29, '#e3f2dc', '#5d8f55', .3, r=3, extra='stroke-dasharray="2 1.3"')
mrect(59.5, 12.5, 29, 21, '#e3f2dc', '#5d8f55', .3, r=3, extra='stroke-dasharray="2 1.3"')
def flow(d): a(f'<path d="{d}" fill="none" stroke="{BLUE}" stroke-width=".7" stroke-dasharray="2.6 1.5" marker-end="url(#m)"/>')
for s in (-1, 1):
    c = lambda x, dy: f'{X(x):.2f} {Y(23+s*dy):.2f}'
    flow(f'M{c(99,3)} C{c(96.5,3.2)} {c(97,7.5)} {c(93,8.2)} S{c(82,8.2)} {c(78,8.2)} L{c(64,8.2)}')
    flow(f'M{c(59,8)} C{c(56,8)} {c(55,8.5)} {c(51.5,8.5)} L{c(47,8.5)}')
    flow(f'M{c(54.7,11)} L{c(54.7,21.5)}')
flow(f'M{X(111)} {Y(23)} L{X(103.2)} {Y(23)}')

# ---------- 40 gian hàng ----------
def booths(y, start, d):
    for i in range(10):
        x = 20+3*i
        mrect(x, y, 3, 3, '#fff', NAVY, .3)
        e = y if d < 0 else y+3
        mrect(x+.12, e-(.0 if d < 0 else .32), 2.76, .32, BLUE)
        cx, cy = X(x+1.5), Y(y+1.5)
        text(cx, cy-d*.7, f'{start+i:02d}', 4.4, NAVY, 800)
        tri(cx, cy+d*3, d, BLUE)
booths(0, 1, -1); booths(3, 11, 1); booths(40, 21, -1); booths(43, 31, 1)
for y in (0, 40): mrect(20, y, 30, 6, 'none', NAVY, .7)

# ---------- khu gỗ ----------
for r in (0, 1):
    for i in range(4):
        x, y, d = 59.5+8.75*i, 5*r, (-1, 1)[r]
        mrect(x, y, 8.75, 5, WOODL, WOOD, .3)
        mrect(x+.2, y if d < 0 else y+4.65, 8.35, .35, WOOD)
        cx, cy = X(x+4.375), Y(y+2.5)
        text(cx, cy-2.6 if d > 0 else cy+1.2, f'GỖ {r*4+i+1}', 4.4, '#5b3714', 800)
        text(cx, cy+(1.8 if d > 0 else 5.6), '8,75 × 5 m', 2.6, '#5b3714')
        tri(cx, cy+d*(5.6), d, WOOD, 1.4)
mrect(59.5, 0, 35, 10, 'none', WOOD, .8)

# ---------- khu thắng cố ----------
mrect(59.5, 36, 35, 10, HOTL, HOT, .8)
mrect(59.5, 43, 35, 3, '#f5bfa4', HOT, .25, extra='stroke-dasharray="1.6 1"')
text(X(77), Y(44.5), 'Dải bếp, quầy phục vụ sâu 3 m (gợi ý)', 3, '#7a2409', 700)
for x in (62, 65.6, 69.2, 84.8, 88.4, 92):
    for y in (37.9, 41.1):
        for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            a(f'<circle cx="{X(x+dx*.95):.2f}" cy="{Y(y+dy*.95):.2f}" r=".85" fill="#fff" stroke="{HOT}" stroke-width=".2"/>')
        a(f'<circle cx="{X(x):.2f}" cy="{Y(y):.2f}" r="2.1" fill="#fff" stroke="{HOT}" stroke-width=".3"/>')
text(X(77), Y(38.7), 'KHU THẮNG CỐ', 5, '#7a2409', 800)
text(X(77), Y(40.7), '35 × 10 m', 3.4, '#7a2409', 700)

# ---------- sân khấu / 360 / PTB / cổng ----------
mrect(6, 17, 5, 12, RED, INK, .4)
text(X(7.8), Y(23), 'SÂN KHẤU', 5, '#fff', 800, rot=-90)
text(X(9.7), Y(23), '12 × 5 m', 3.2, '#fff', 700, rot=-90)
mrect(11, 21, 1, 4, '#e88088', INK, .25)
for i in (.33, .66): line(X(11+i), Y(21), X(11+i), Y(25), INK, .15)
# booth check-in 360: bục tròn, vách cong phía Tây, bục đứng ở tâm, mở về phía cổng
a(f'<circle cx="{X(56)}" cy="{Y(23)}" r="{3*K}" fill="{RED}" stroke="{GOLD}" stroke-width=".9"/>')
a(f'<path d="M{X(57.1):.2f} {Y(20.75):.2f} A{2.5*K:.2f} {2.5*K:.2f} 0 1 0 {X(57.1):.2f} {Y(25.25):.2f}" fill="none" stroke="#fff1d6" stroke-width="1.7"/>')
for y in (20.75, 25.25): a(f'<circle cx="{X(57.5):.2f}" cy="{Y(y):.2f}" r=".9" fill="#f49ac0" stroke="#fff" stroke-width=".2"/>')
a(f'<circle cx="{X(56)}" cy="{Y(23)}" r="4.3" fill="#6d1016" stroke="{GOLD}" stroke-width=".5"/>')
text(X(56), Y(23), '360', 3.8, '#fff', 800)
def east(x, y, c, s=1.5): a(f'<path d="M{X(x)} {Y(y)-s} L{X(x)+s*1.3} {Y(y)} L{X(x)} {Y(y)+s}Z" fill="{c}"/>')
east(59.15, 23, RED)
text(X(55.4), Y(27.1), 'CHECK-IN 360', 3.3, RED, 800); text(X(55.4), Y(28.3), '6 × 6 m', 2.8, INK, 700)
# photobooth: bệ 6 × 1 m, mảng sóng, bồn hoa hai đầu, mặt quay ra cổng
mrect(93, 20, 1, 6, NAVY, '#b98a4a', .6, r=.9)
a(f'<path d="M{X(93.25):.2f} {Y(20.5):.2f} C{X(94.1):.2f} {Y(22):.2f} {X(92.9):.2f} {Y(24):.2f} {X(93.7):.2f} {Y(25.5):.2f}" fill="none" stroke="{GOLD}" stroke-width=".7"/>')
for y, c in ((20.45, '#d13fa8'), (20.95, GOLD), (25.05, GOLD), (25.55, '#d13fa8')):
    a(f'<circle cx="{X(93.72):.2f}" cy="{Y(y):.2f}" r=".75" fill="{c}"/>')
east(94.2, 21.2, NAVY, 1.3); east(94.2, 24.8, NAVY, 1.3)
text(X(91.9), Y(23), 'PHOTOBOOTH', 3.4, NAVY, 800, rot=-90)
text(X(90.5), Y(23), 'PTB 6 × 1 m', 2.8, NAVY, 700, rot=-90)
text(X(97), Y(23.8), 'Khoảng chụp', 2.3, NAVY, 700)
def badge(x, y, n):
    a(f'<circle cx="{x}" cy="{y}" r="2.7" fill="#fff" stroke="{NAVY}" stroke-width=".6"/>'); text(x, y, n, 3.4, NAVY, 800)
badge(X(8.5), Y(15.7), 'A'); badge(X(101), Y(15.7), 'D'); badge(X(92.2), Y(17.3), 'B'); badge(X(56), Y(18.6), 'C')
mrect(100, 17, 2, 12, '#f08a1d', INK, .4)
text(X(101.25), Y(23), 'CỔNG 12 m', 3.5, '#fff', 800, rot=-90)
text(X(105), Y(20.6), 'CỔNG', 3.6, INK, 800); text(X(105), Y(21.8), 'CHÍNH', 3.6, INK, 800)
text(X(105), Y(24.3), 'Lối vào', 2.7, BLUE, 700)

# ---------- nhãn ----------
text(X(30), Y(21), 'SÂN SINH HOẠT CHUNG', 6, '#1e4d24', 800)
text(X(30), Y(23.4), 'Khán giả, biểu diễn, trò chơi cộng đồng', 3.2, '#1e4d24')
text(X(30), Y(25.2), 'Khoảng giữa hai dãy: 30 × 34 m = 1.020 m²', 3.2, '#1e4d24', 700)
text(X(75), Y(21), 'KHÔNG GIAN TRUNG TÂM', 5.4, '#1e4d24', 800)
text(X(75), Y(23.4), 'Tổ chức hoạt động chung', 3.2, '#1e4d24')
text(X(75), Y(25.2), 'Khoảng giữa hai khu: 35 × 26 m = 910 m²', 3.2, '#1e4d24', 700)
text(X(35), Y(7.2), 'DÃY PHÍA BẮC: 20 GIAN 3 × 3 m (01-20)', 3.2, NAVY, 800)
text(X(35), Y(38.8), 'DÃY PHÍA NAM: 20 GIAN 3 × 3 m (21-40)', 3.2, NAVY, 800)
text(X(77), Y(11.2), 'KHU GỖ 35 × 10 m: 8 GIAN', 3.2, '#5b3714', 800)
for y, s in ((-2.2, 'Mặt ngoài: lối khách trên vỉa hè'), (48.2, 'Mặt ngoài: lối khách trên vỉa hè')):
    text(X(35), Y(y), s, 2.8, DIM); text(X(77), Y(y), 'Mặt đường' if y < 0 else 'Lối tiếp vận bếp (gợi ý)', 2.8, DIM)

# ---------- kích thước ----------
dimh([0, 6, 11, 20, 50, 59.5, 94.5, 100, 102, 112], 37.2, 41.2)
dimh([0, 112], 231.8, 226, ['112 m'])
dimv([-4.5, 0, 6, 40, 46, 50.5], 16, 22.5)
dimv([-4.5, 0, 10, 36, 46, 50.5], 404, 397.5, 1)
for y, x1, x2 in ((0, 0, 20), (6, 0, 20), (40, 0, 20), (46, 0, 20), (0, 94.5, 112), (10, 94.5, 112), (36, 94.5, 112), (46, 94.5, 112)):
    line(X(x1), Y(y), X(x2), Y(y), DIM, .12, 'stroke-dasharray="1 1"')
line(X(51.3), Y(6), X(51.3), Y(40)); tick(X(51.3), Y(6)); tick(X(51.3), Y(40))
text(X(51.3)-2, Y(12), '34 m', 2.8, INK, 700, rot=-90)
for y in (6, 40): line(X(50), Y(y), X(51.7), Y(y), DIM, .13)
line(X(94), Y(23), X(100), Y(23)); tick(X(94), Y(23)); tick(X(100), Y(23)); text(X(97), Y(23)-2.1, '6', 2.8, INK, 700)
# hướng Bắc
a(f'<g transform="translate(29 220)"><circle r="5" fill="#fff" stroke="{INK}" stroke-width=".3"/><path d="M0-4.2 1.7 2.6 0 1.4z" fill="{INK}"/><path d="M0-4.2-1.7 2.6 0 1.4z" fill="#fff" stroke="{INK}" stroke-width=".2"/></g>')
text(29, 212.8, 'B', 3.4, INK, 800)

# ---------- dải dưới ----------
y0 = 238
def head(x, w, s):
    rect(x, y0, w, 51, '#fff', '#9aa3b2', .25); rect(x, y0, w, 6, NAVY)
    text(x+3, y0+3, s, 3, '#fff', 700, 'start')
head(8, 100, 'BẢNG TỔNG HỢP HẠNG MỤC')
rows = [('Gian hàng Bắc (01-20)', '20 gian', '3 × 3 m/gian', '180', '#fff', NAVY),
        ('Gian hàng Nam (21-40)', '20 gian', '3 × 3 m/gian', '180', '#fff', NAVY),
        ('Khu gỗ (Gỗ 1-8)', '8 gian', '8,75 × 5 m/gian', '350', WOODL, WOOD),
        ('Khu thắng cố', '1 khu', '35 × 10 m', '350', HOTL, HOT),
        ('Sân khấu (A)', '1', '12 × 5 m', '60', RED, INK),
        ('Photobooth - PTB (B)', '1', '6 × 1 m', '6', NAVY, INK),
        ('Booth check-in 360 (C)', '1', '6 × 6 m', '36', RED, GOLD),
        ('Cổng chính (D)', '1', 'Rộng 12 m', '-', '#f08a1d', INK)]
yy = y0+9.2
for x, s, an in ((18, 'Hạng mục', 'start'), (58, 'Số lượng', 'start'), (72, 'Kích thước', 'start'), (105, 'm²', 'end')):
    text(x, yy, s, 2.7, DIM, 700, an)
for i, (n, q, k, s, f, st) in enumerate(rows):
    y = yy+4.75*(i+1)
    line(11, y-2.38, 105.5, y-2.38, '#ccd2dc', .15)
    rect(12, y-1.5, 3, 3, f, st, .3)
    text(18, y, n, 3, INK, 700, 'start'); text(58, y, q, 3, INK, 500, 'start')
    text(72, y, k, 3, INK, 500, 'start'); text(105, y, s, 3, INK, 700, 'end')

def view(x, n, title, img, cap):
    head(x, 49, '')
    badge(x+4.5, y0+3, n); text(x+9, y0+3, title, 3, '#fff', 700, 'start')
    a(f'<image x="{x+1}" y="{y0+7}" width="47" height="28.5" preserveAspectRatio="xMidYMid meet" xlink:href="data:image/webp;base64,{b64(img)}"/>')
    for i, c in enumerate(cap): text(x+2.5, y0+39+4.1*i, c, 2.5, INK, 700 if i == 0 else 500, 'start')
view(110, 'A', 'SÂN KHẤU', IMG_SK, ('Sân khấu 12 × 5 m', 'Vị trí: đầu Tây', 'Quay mặt vào sân chung'))
view(161, 'B', 'PHOTOBOOTH (PTB)', IMG_PTB, ('Bệ 6 × 1 m', 'Vị trí: cách cổng 6 m', 'Mặt chữ quay ra cổng chính'))
view(212, 'C', 'CHECK-IN 360', IMG_360, ('Mặt bằng 6 × 6 m', 'Vị trí: giữa sân, bục quay ở tâm', 'Mặt mở về phía cổng'))
view(263, 'D', 'CỔNG CHÍNH', IMG_CONG, ('Cổng rộng 12 m', 'Vị trí: đầu Đông, lối vào chính', 'Mặt chữ quay ra ngoài đón khách'))

head(314, 62, 'KÝ HIỆU VÀ GHI CHÚ')
y = y0+9
tri(319.5, y+.2, -1, BLUE, 1.2); text(324, y, 'Mặt mở gian hàng, hướng nhìn', 2.5, INK, 500, 'start')
y += 4.2; a(f'<path d="M316.5 {y}H322.5" stroke="{BLUE}" stroke-width=".7" stroke-dasharray="2 1" marker-end="url(#m)"/>')
text(324, y, 'Hướng di chuyển của khách', 2.5, INK, 500, 'start')
for i, t in enumerate(('1. Kích thước tính bằng mét (m).',
                       '2. Vỉa hè, biên cỏ đo từ sơ đồ hiện trạng,',
                       ' cần đo thực địa trước khi thi công.',
                       '3. Khu gỗ, thắng cố ăn vào sân 4 m,',
                       ' lòng sân tại đây còn 26 m.',
                       '4. Hướng mặt PTB và check-in 360 là đề xuất.',
                       '5. Bàn ghế, dải bếp thắng cố: gợi ý.',
                       '6. Ảnh A-D minh họa; cánh trang trí hai bên',
                       ' cổng chưa thể hiện trên mặt bằng.')):
    text(319.2 if t[0] == ' ' else 316, y+4.7+3.65*i, t.strip(), 2.5, INK, 500, 'start')

rect(378, y0, 34, 51, '#fff', '#9aa3b2', .25); rect(378, y0, 34, 6, NAVY); text(381, y0+3, 'THÔNG TIN', 3, '#fff', 700, 'start')
for i, (k, v) in enumerate((('Tỷ lệ', '1:300'), ('Khổ giấy', 'A3 ngang'), ('Bản vẽ', 'MB-01'), ('Cập nhật', 'Lần 3'), ('Lập', '22/12/2026'))):
    y = y0+10+5*i
    text(381, y, k, 2.8, DIM, 500, 'start'); text(409.5, y, v, 2.8, INK, 700, 'end'); line(381, y+2.5, 409.5, y+2.5, '#ccd2dc', .15)
sx, sy = 381, y0+42
text(381, sy-3.2, 'Thước tỷ lệ (m)', 2.6, DIM, 500, 'start')
for i in range(3): rect(sx+i*2.5*K, sy, 2.5*K, 2, (INK, '#fff')[i % 2], INK, .25)
for i in range(4): text(sx+i*2.5*K, sy+4.4, fm(i*2.5), 2.6, INK, 700, 'start' if i == 0 else 'middle')
a('</svg>')
open(OUT, 'w').write('\n'.join(o))

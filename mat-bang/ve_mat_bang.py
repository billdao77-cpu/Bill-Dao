"""Mặt bằng 2D hội chợ xuân – A3 ngang, tỷ lệ 1:300 (1 m = 10/3 mm).
Dùng: python3 ve_mat_bang.py <thư mục font woff2> <ảnh sân khấu webp> <file svg xuất ra>
Gốc toạ độ (m): x = 0 mép ngoài vỉa hè phía Tây; y = 0 mép cỏ phía Bắc."""
import base64, sys
F, IMG, OUT = sys.argv[1:4]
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
a(f'<circle cx="{X(56)}" cy="{Y(23)}" r="{3*K}" fill="{GOLD}" stroke="{NAVY}" stroke-width=".7"/>')
text(X(56), Y(22.6), '360', 6, NAVY, 800); text(X(56), Y(24.2), '6 × 6 m', 2.8, NAVY, 700)
mrect(93, 20, 1, 6, NAVY, INK, .3)
text(X(91.9), Y(23), 'PTB', 4.6, NAVY, 800, rot=-90)
text(X(90.5), Y(23), '6 × 1 m', 2.8, NAVY, 700, rot=-90)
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
head(8, 166, 'BẢNG TỔNG HỢP HẠNG MỤC')
rows = [('Gian hàng phía Bắc (01-20)', '20 gian', '3 × 3 m/gian', '180', '#fff', NAVY),
        ('Gian hàng phía Nam (21-40)', '20 gian', '3 × 3 m/gian', '180', '#fff', NAVY),
        ('Khu gỗ (Gỗ 1-8)', '8 gian', '8,75 × 5 m/gian', '350', WOODL, WOOD),
        ('Khu thắng cố', '1 khu', '35 × 10 m', '350', HOTL, HOT),
        ('Sân khấu', '1', '12 × 5 m', '60', RED, INK),
        ('Booth 360', '1', '6 × 6 m', '36', GOLD, NAVY),
        ('Photobooth (PTB)', '1', '6 × 1 m', '6', NAVY, INK),
        ('Cổng chính', '1', 'Rộng 12 m', '-', '#f08a1d', INK)]
yy = y0+9.2
for x, s, an in ((18, 'Hạng mục', 'start'), (88, 'Số lượng', 'start'), (116, 'Kích thước', 'start'), (170, 'Diện tích (m²)', 'end')):
    text(x, yy, s, 2.7, DIM, 700, an)
for i, (n, q, k, s, f, st) in enumerate(rows):
    y = yy+4.75*(i+1)
    line(11, y-2.38, 171, y-2.38, '#ccd2dc', .15)
    rect(12, y-1.5, 3, 3, f, st, .3)
    text(18, y, n, 3, INK, 700, 'start'); text(88, y, q, 3, INK, 500, 'start')
    text(116, y, k, 3, INK, 500, 'start'); text(170, y, s, 3, INK, 700, 'end')

head(177, 79, 'SÂN KHẤU: PHỐI CẢNH THAM KHẢO')
a(f'<image x="178" y="{y0+6.6}" width="77" height="43.5" preserveAspectRatio="xMidYMid meet" xlink:href="data:image/webp;base64,{b64(IMG)}"/>')

head(259, 87, 'KÝ HIỆU VÀ GHI CHÚ')
y = y0+10
rect(262, y-1.6, 5, 3.4, '#fff', NAVY, .25); rect(262.2, y-1.6, 4.6, .8, BLUE); tri(264.5, y+.6, -1, BLUE, .9)
text(270, y, 'Vạch màu và tam giác: mặt mở gian hàng', 2.6, INK, 500, 'start')
y += 5; a(f'<path d="M262 {y}H268" stroke="{BLUE}" stroke-width=".7" stroke-dasharray="2 1" marker-end="url(#m)"/>')
text(270, y, 'Hướng di chuyển của khách', 2.6, INK, 500, 'start')
for i, s in enumerate(('1. Kích thước trên bản vẽ tính bằng mét (m).',
                       '2. Vỉa hè và biên cỏ đo lại từ sơ đồ hiện trạng, cần',
                       '    đo thực địa trước khi thi công.',
                       '3. Hai khu 35 × 10 m sát mép cỏ, ăn vào sân 4 m so',
                       '    với dãy gian hàng; khoảng thông thủy còn 26 m.',
                       '4. Bàn ghế, dải bếp khu thắng cố là phương án gợi ý.')):
    text(265.2 if s[0] == ' ' else 262, y+5.4+4.6*i, s.strip(), 2.6, INK, 500, 'start')

rect(349, y0, 63, 51, '#fff', '#9aa3b2', .25); rect(349, y0, 63, 6, NAVY); text(352, y0+3, 'THÔNG TIN BẢN VẼ', 3, '#fff', 700, 'start')
for i, (k, v) in enumerate((('Tỷ lệ', '1:300'), ('Khổ giấy', 'A3 ngang'), ('Bản vẽ', 'MB-01'), ('Ngày', '22/12/2026'))):
    y = y0+10+5.4*i
    text(352, y, k, 2.8, DIM, 500, 'start'); text(409, y, v, 3.2, INK, 700, 'end'); line(352, y+2.7, 409, y+2.7, '#ccd2dc', .15)
sx, sy = 352, y0+40
text(352, sy-5, 'Thước tỷ lệ (m)', 2.6, DIM, 500, 'start')
for i in range(3): rect(sx+i*5*K, sy, 5*K, 2, (INK, '#fff')[i % 2], INK, .25)
for i in range(4): text(sx+i*5*K, sy+4.4, str(i*5), 2.6, INK, 700, 'start' if i == 0 else 'middle')
a('</svg>')
open(OUT, 'w').write('\n'.join(o))

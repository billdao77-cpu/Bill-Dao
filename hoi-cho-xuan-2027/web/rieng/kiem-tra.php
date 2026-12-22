<?php
// Kiểm tra dữ liệu hồ sơ. Trả về [$data, $errors]; $errors rỗng nghĩa là hợp lệ.

const LOAI_HINH = ['Doanh nghiệp', 'Hợp tác xã', 'Hộ kinh doanh', 'Làng nghề, nghệ nhân', 'Cơ quan, tổ chức', 'Cá nhân'];

function doDai(string $s): int { return (int) preg_match_all('/./us', $s); }

function chuanSdt($v): ?string
{
    $s = preg_replace('/[\s.()-]/', '', is_scalar($v) ? (string) $v : '');
    if (strpos($s, '+84') === 0) $s = '0' . substr($s, 3);
    elseif (preg_match('/^84\d{9,10}$/D', $s)) $s = '0' . substr($s, 2);
    return preg_match('/^(0[35789]\d{8}|02\d{9})$/D', $s) ? $s : null;
}

function gianKhu(array $k): array { return array_merge(...array_column($k['hang'], 'gian')); }

function timKhu(array $cfg, $ma): ?array
{
    foreach ($cfg['khu'] as $k) if ($k['ma'] === $ma) return $k;
    return null;
}

function soNguyen($v): ?int
{
    if (is_int($v)) return $v;
    return is_string($v) && preg_match('/^\d{1,9}$/D', $v) ? (int) $v : null;
}

function kiemTra(array $cfg, array $b): array
{
    $d = $e = [];
    $chu = function (string $k, string $ten, int $max, bool $batBuoc = false) use (&$d, &$e, $b) {
        $v = trim(is_string($b[$k] ?? null) ? $b[$k] : '');
        if ($batBuoc && $v === '') $e[$k] = "Vui lòng nhập $ten.";
        elseif (doDai($v) > $max) $e[$k] = "Tối đa $max ký tự.";
        $d[$k] = $v;
    };
    $chu('tenDonVi', 'tên đơn vị', 160, true);
    $chu('nguoiLienHe', 'họ tên người liên hệ', 100, true);
    $chu('diaChi', 'địa chỉ', 240, true);
    $chu('sanPham', 'sản phẩm trưng bày', 1000, true);
    $chu('email', 'email', 160);
    $chu('maSoThue', 'mã số thuế', 20);
    $chu('giayAttp', 'số giấy an toàn thực phẩm', 80);
    $chu('yeuCau', 'yêu cầu khác', 1000);

    $chon = function (string $k, array $ds, string $loi) use (&$d, &$e, $b) {
        $d[$k] = $b[$k] ?? null;
        if (!in_array($d[$k], $ds, true)) $e[$k] = $loi;
    };
    $chon('loaiHinh', LOAI_HINH, 'Vui lòng chọn loại hình.');
    $chon('dungLua', ['Có', 'Không'], 'Vui lòng chọn Có hoặc Không.');
    $chon('nganhHang', $cfg['nganhHang'], 'Vui lòng chọn ngành hàng.');
    $chon('khu', array_column($cfg['khu'], 'ma'), 'Vui lòng chọn khu.');

    $d['dienThoai'] = chuanSdt($b['dienThoai'] ?? '');
    if (!$d['dienThoai']) $e['dienThoai'] = 'Số điện thoại chưa đúng, ví dụ 0912 345 678.';
    if ($d['email'] !== '' && !preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]+$/D', $d['email'])) $e['email'] = 'Email chưa đúng định dạng.';
    $d['maSoThue'] = preg_replace('/\s/', '', $d['maSoThue']);
    if ($d['maSoThue'] !== '' && !preg_match('/^(\d{10}(-?\d{3})?|\d{12})$/D', $d['maSoThue'])) $e['maSoThue'] = 'Mã số thuế gồm 10, 12 hoặc 13 chữ số.';

    $w = $b['congSuat'] ?? '';
    $d['congSuat'] = $w === '' ? 0 : soNguyen($w);
    if ($d['congSuat'] === null || $d['congSuat'] < 0 || $d['congSuat'] > 50000) $e['congSuat'] = 'Nhập số watt từ 0 đến 50.000.';

    $khu = timKhu($cfg, $d['khu']);
    $d['gian'] = [];
    foreach (is_array($b['gian'] ?? null) ? $b['gian'] : [] as $g) $d['gian'][] = is_string($g) ? $g : '';
    $d['gian'] = array_values(array_unique($d['gian']));
    sort($d['gian'], SORT_STRING);
    if (array_diff($d['gian'], array_merge(...array_map('gianKhu', $cfg['khu'])))) $e['gian'] = 'Có gian không tồn tại trong sơ đồ.';
    elseif ($khu && array_diff($d['gian'], gianKhu($khu))) $e['gian'] = 'Các gian phải cùng khu đã chọn.';

    $max = $cfg['soGianToiDa'];
    $d['soLuong'] = count($d['gian']) ?: soNguyen($b['soLuong'] ?? null);
    if (!$d['soLuong'] || $d['soLuong'] < 1 || $d['soLuong'] > $max) $e['soLuong'] = "Mỗi đơn vị đăng ký từ 1 đến $max gian.";
    elseif ($khu && $d['soLuong'] > count(gianKhu($khu))) $e['soLuong'] = 'Khu này chỉ có ' . count(gianKhu($khu)) . ' gian.';
    return [$d, $e];
}

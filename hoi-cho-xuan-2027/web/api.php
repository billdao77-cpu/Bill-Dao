<?php
// Máy chủ đăng ký gian hàng: api.php?viec=<tên việc>. Cần PHP 7.4 trở lên.
ini_set('display_errors', '0');
require __DIR__ . '/rieng/kiem-tra.php';

const TRANG_THAI = ['cho_duyet' => 'Chờ duyệt', 'da_duyet' => 'Đã duyệt', 'tu_choi' => 'Từ chối', 'da_huy' => 'Đã hủy'];
const COT = ['tenDonVi', 'loaiHinh', 'maSoThue', 'nguoiLienHe', 'dienThoai', 'email', 'diaChi', 'khu', 'soLuong', 'nganhHang', 'sanPham', 'giayAttp', 'congSuat', 'dungLua', 'yeuCau'];
const PHIEN_GIAY = 43200;

class Loi extends Exception
{
    public $them;
    function __construct(int $ma, string $loi, array $them = []) { parent::__construct($loi, $ma); $this->them = $them; }
}

function caiDat(): array { static $c; return $c ??= require __DIR__ . '/rieng/cai-dat.php'; }

function cauHinh(): array
{
    static $c;
    if (!$c) {
        $c = json_decode(file_get_contents(__DIR__ . '/config.json'), true);
        if (!is_array($c)) throw new Exception('config.json sai cú pháp: ' . json_last_error_msg());
    }
    return $c;
}

/** Khóa bí mật và tên tệp dữ liệu ngẫu nhiên, tạo một lần ở lần chạy đầu. */
function khoa(): array
{
    static $k;
    if ($k) return $k;
    $f = __DIR__ . '/rieng/khoa.php';
    if (!is_file($f)) {
        $tam = __DIR__ . '/rieng/khoa-' . bin2hex(random_bytes(6)) . '.php';
        $nd = '<?php return ' . var_export(['biMat' => bin2hex(random_bytes(32)), 'tep' => 'dang-ky-' . bin2hex(random_bytes(16)) . '.db'], true) . ";\n";
        if (@file_put_contents($tam, $nd) !== strlen($nd)) throw new Loi(500, 'Thư mục "rieng" chưa cho phép ghi. Quản trị viên cần cấp quyền ghi (755 hoặc 775).');
        @link($tam, $f) || is_file($f) || @rename($tam, $f); // link không ghi đè nếu yêu cầu khác tạo trước
        @unlink($tam);
        clearstatcache();
    }
    return $k = require $f;
}

function laMysql(): bool { return caiDat()['csdl'] !== ''; }

function db(): PDO
{
    static $db;
    if ($db) return $db;
    $c = caiDat();
    $opt = [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC];
    if (laMysql()) $db = new PDO($c['csdl'], $c['csdlTaiKhoan'], $c['csdlMatKhau'], $opt);
    else {
        if (!in_array('sqlite', PDO::getAvailableDrivers(), true)) throw new Loi(500, 'Hosting chưa bật SQLite. Quản trị viên cần điền MySQL trong rieng/cai-dat.php.');
        $db = new PDO('sqlite:' . __DIR__ . '/rieng/' . khoa()['tep'], null, null, $opt + [PDO::ATTR_TIMEOUT => 10]);
    }
    $id = laMysql() ? 'INT AUTO_INCREMENT PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT';
    $duoi = laMysql() ? ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin' : '';
    $db->exec("CREATE TABLE IF NOT EXISTS hcx27_ho_so (
        id $id, ma VARCHAR(20) NOT NULL UNIQUE, tenDonVi TEXT NOT NULL, loaiHinh TEXT NOT NULL, maSoThue TEXT NOT NULL,
        nguoiLienHe TEXT NOT NULL, dienThoai VARCHAR(20) NOT NULL, email TEXT NOT NULL, diaChi TEXT NOT NULL,
        khu VARCHAR(20) NOT NULL, soLuong INTEGER NOT NULL, nganhHang TEXT NOT NULL, sanPham TEXT NOT NULL, giayAttp TEXT NOT NULL,
        congSuat INTEGER NOT NULL, dungLua TEXT NOT NULL, yeuCau TEXT NOT NULL,
        trangThai VARCHAR(20) NOT NULL, daNopPhi INTEGER NOT NULL, phanHoi TEXT NOT NULL, ghiChu TEXT NOT NULL,
        taoLuc VARCHAR(30) NOT NULL, suaLuc VARCHAR(30) NOT NULL)$duoi");
    // khóa chính bảo đảm một gian chỉ thuộc một hồ sơ
    $db->exec("CREATE TABLE IF NOT EXISTS hcx27_gian (so VARCHAR(60) PRIMARY KEY, hoSo INTEGER NOT NULL)$duoi");
    $db->exec("CREATE TABLE IF NOT EXISTS hcx27_gioi_han (khoa VARCHAR(100) PRIMARY KEY, n INTEGER NOT NULL, het INTEGER NOT NULL)$duoi");
    return $db;
}

function hoi(string $sql, array $ts = []): PDOStatement { $q = db()->prepare($sql); $q->execute($ts); return $q; }

/** Chạy tuần tự từng giao dịch ghi, để kiểm tra và ghi không bị chen ngang. */
function giaoDich(callable $f)
{
    $db = db();
    if (laMysql()) {
        if ((int) $db->query("SELECT GET_LOCK('hcx27', 10)")->fetchColumn() !== 1) throw new Loi(503, 'Hệ thống đang bận. Vui lòng thử lại.');
        $db->exec('START TRANSACTION');
    } else $db->exec('BEGIN IMMEDIATE');
    try { $r = $f(); $db->exec('COMMIT'); return $r; }
    catch (Throwable $e) { $db->exec('ROLLBACK'); throw $e; }
    finally { if (laMysql()) $db->query("SELECT RELEASE_LOCK('hcx27')")->fetchAll(); }
}

function gioiHan(string $nhom, int $toiDa, int $giay): void
{
    $k = $nhom . '|' . substr(hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', khoa()['biMat']), 0, 32);
    $n = giaoDich(function () use ($k, $giay) {
        hoi('DELETE FROM hcx27_gioi_han WHERE het < ?', [time()]);
        if (!hoi('UPDATE hcx27_gioi_han SET n = n + 1 WHERE khoa = ?', [$k])->rowCount())
            hoi('INSERT INTO hcx27_gioi_han (khoa, n, het) VALUES (?, 1, ?)', [$k, time() + $giay]);
        return (int) hoi('SELECT n FROM hcx27_gioi_han WHERE khoa = ?', [$k])->fetchColumn();
    });
    if ($n > $toiDa) throw new Loi(429, 'Bạn thao tác quá nhiều lần. Vui lòng thử lại sau ít phút.');
}

// ---------- Hồ sơ ----------

function dangMo(): bool
{
    $c = cauHinh();
    if (!$c['moDangKy'] || !$c['hanDangKy']) return (bool) $c['moDangKy'];
    $h = strtotime($c['hanDangKy']);
    if ($h === false) throw new Exception('config.json: hanDangKy phải có dạng 2026-12-25T17:00:00+07:00');
    return time() < $h;
}

function gianCua(int $id): array { return hoi('SELECT so FROM hcx27_gian WHERE hoSo = ? ORDER BY so', [$id])->fetchAll(PDO::FETCH_COLUMN); }

function dayDu(array $r, ?array $gian = null): array
{
    foreach (['id', 'soLuong', 'congSuat'] as $k) $r[$k] = (int) $r[$k];
    $r['daNopPhi'] = (bool) $r['daNopPhi'];
    $r['gian'] = $gian ?? gianCua($r['id']);
    $gia = timKhu(cauHinh(), $r['khu'])['tienDichVu'] ?? null;
    $r['phi'] = $gia === null ? null : $gia * $r['soLuong'];
    return $r;
}

function congKhai(array $r): array
{
    return array_intersect_key(dayDu($r), array_flip(['ma', 'tenDonVi', 'khu', 'soLuong', 'gian', 'trangThai', 'phanHoi', 'daNopPhi', 'phi', 'taoLuc']));
}

function tatCaHoSo(string $thuTu): array
{
    $gian = [];
    foreach (hoi('SELECT so, hoSo FROM hcx27_gian ORDER BY so') as $g) $gian[$g['hoSo']][] = $g['so'];
    return array_map(fn($r) => dayDu($r, $gian[$r['id']] ?? []), hoi("SELECT * FROM hcx27_ho_so ORDER BY id $thuTu")->fetchAll());
}

function ganGian(int $id, array $ds): void
{
    hoi('DELETE FROM hcx27_gian WHERE hoSo = ?', [$id]);
    $daCo = array_values(array_filter($ds, fn($so) => hoi('SELECT 1 FROM hcx27_gian WHERE so = ?', [$so])->fetchColumn()));
    if ($daCo) throw new Loi(409, 'Gian ' . implode(', ', $daCo) . ' vừa có đơn vị khác giữ. Vui lòng chọn gian khác.', ['gian' => $daCo]);
    foreach ($ds as $so) hoi('INSERT INTO hcx27_gian (so, hoSo) VALUES (?, ?)', [$so, $id]);
}

function bayGio(): string { return gmdate('Y-m-d\TH:i:s\Z'); }

function dangKy(array $b): array
{
    if (!dangMo()) throw new Loi(403, 'Đã đóng nhận đăng ký.');
    [$d, $e] = kiemTra(cauHinh(), $b);
    if (($b['dongY'] ?? null) !== true) $e['dongY'] = 'Cần đồng ý để Ban Tổ chức xử lý hồ sơ.';
    if ($e) throw new Loi(422, 'Vui lòng kiểm tra lại các mục được đánh dấu.', ['errors' => $e]);
    gioiHan('dang-ky', 30, 3600);
    return giaoDich(function () use ($d) {
        $max = cauHinh()['soGianToiDa'];
        $n = (int) hoi("SELECT COALESCE(SUM(soLuong), 0) FROM hcx27_ho_so WHERE dienThoai = ? AND trangThai IN ('cho_duyet', 'da_duyet')", [$d['dienThoai']])->fetchColumn();
        if ($n + $d['soLuong'] > $max) throw new Loi(422, "Số điện thoại này sẽ vượt mức $max gian cho mỗi đơn vị.", ['errors' => ['dienThoai' => "Đã đăng ký $n gian, tối đa $max gian."]]);
        $chu = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
        $ma = 'HY27-';
        for ($i = 0; $i < 7; $i++) $ma .= $chu[random_int(0, strlen($chu) - 1)];
        $r = ['ma' => $ma, 'trangThai' => 'cho_duyet', 'daNopPhi' => 0, 'phanHoi' => '', 'ghiChu' => '', 'taoLuc' => bayGio(), 'suaLuc' => bayGio()];
        foreach (COT as $c) $r[$c] = $d[$c];
        hoi('INSERT INTO hcx27_ho_so (' . implode(', ', array_keys($r)) . ') VALUES (' . implode(', ', array_fill(0, count($r), '?')) . ')', array_values($r));
        $id = (int) db()->lastInsertId();
        ganGian($id, $d['gian']);
        return congKhai(hoi('SELECT * FROM hcx27_ho_so WHERE id = ?', [$id])->fetch());
    });
}

function capNhat(array $b): array
{
    return giaoDich(function () use ($b) {
        $id = soNguyen($b['id'] ?? null) ?? 0;
        $cu = hoi('SELECT * FROM hcx27_ho_so WHERE id = ?', [$id])->fetch();
        if (!$cu) throw new Loi(404, 'Không tìm thấy hồ sơ.');
        $moi = array_merge(dayDu($cu), $b);
        if (!is_string($moi['trangThai']) || !isset(TRANG_THAI[$moi['trangThai']])) throw new Loi(422, 'Trạng thái không hợp lệ.');
        if (!in_array($moi['trangThai'], ['cho_duyet', 'da_duyet'], true)) $moi['gian'] = [];
        [$d, $e] = kiemTra(cauHinh(), $moi);
        foreach (['phanHoi', 'ghiChu'] as $k) if (!is_string($moi[$k]) || doDai($moi[$k]) > 1000) $e[$k] = 'Tối đa 1000 ký tự.';
        if ($e) throw new Loi(422, implode(' ', $e), ['errors' => $e]);
        if ($moi['trangThai'] === 'da_duyet' && !$d['gian']) throw new Loi(422, 'Cần xếp số gian trước khi duyệt.');
        ganGian($id, $d['gian']);
        $r = ['trangThai' => $moi['trangThai'], 'daNopPhi' => $moi['daNopPhi'] === true ? 1 : 0, 'phanHoi' => trim($moi['phanHoi']), 'ghiChu' => trim($moi['ghiChu']), 'suaLuc' => bayGio()];
        foreach (COT as $c) $r[$c] = $d[$c];
        hoi('UPDATE hcx27_ho_so SET ' . implode(', ', array_map(fn($c) => "$c = ?", array_keys($r))) . ' WHERE id = ?', array_merge(array_values($r), [$id]));
        return dayDu(hoi('SELECT * FROM hcx27_ho_so WHERE id = ?', [$id])->fetch());
    });
}

function xuatExcel(): void
{
    require __DIR__ . '/rieng/xlsx.php';
    $gio = fn($s) => (new DateTime($s))->setTimezone(new DateTimeZone('Asia/Ho_Chi_Minh'))->format('d/m/Y H:i');
    $cot = [
        ['Mã hồ sơ', 15, fn($r) => $r['ma']], ['Trạng thái', 12, fn($r) => TRANG_THAI[$r['trangThai']]], ['Đơn vị', 34, fn($r) => $r['tenDonVi']],
        ['Loại hình', 18, fn($r) => $r['loaiHinh']], ['Mã số thuế', 16, fn($r) => $r['maSoThue']], ['Người liên hệ', 22, fn($r) => $r['nguoiLienHe']],
        ['Điện thoại', 14, fn($r) => $r['dienThoai']], ['Email', 26, fn($r) => $r['email']], ['Địa chỉ', 36, fn($r) => $r['diaChi']],
        ['Khu', 18, fn($r) => timKhu(cauHinh(), $r['khu'])['ten'] ?? $r['khu']], ['Số lượng gian', 13, fn($r) => $r['soLuong']],
        ['Số gian', 18, fn($r) => implode(', ', $r['gian'])], ['Ngành hàng', 26, fn($r) => $r['nganhHang']], ['Sản phẩm', 40, fn($r) => $r['sanPham']],
        ['Giấy ATTP', 18, fn($r) => $r['giayAttp']], ['Công suất điện (W)', 18, fn($r) => $r['congSuat']], ['Dùng lửa', 10, fn($r) => $r['dungLua']],
        ['Yêu cầu khác', 30, fn($r) => $r['yeuCau']], ['Tiền dịch vụ (đồng)', 18, fn($r) => $r['phi'] ?? ''], ['Đã nộp tiền', 12, fn($r) => $r['daNopPhi'] ? 'Có' : 'Chưa'],
        ['Phản hồi', 30, fn($r) => $r['phanHoi']], ['Ghi chú nội bộ', 30, fn($r) => $r['ghiChu']], ['Gửi lúc', 18, fn($r) => $gio($r['taoLuc'])],
    ];
    $x = taoXlsx('Đăng ký', $cot, array_map(fn($r) => array_map(fn($c) => $c[2]($r), $cot), tatCaHoSo('ASC')));
    header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    header('Content-Disposition: attachment; filename="dang-ky-gian-hang-2027.xlsx"');
    header('Content-Length: ' . strlen($x));
    echo $x;
}

// ---------- Đăng nhập quản trị: cookie có hạn, ký bằng khóa bí mật và mật khẩu ----------

function kyPhien(int $het): string { return $het . '.' . hash_hmac('sha256', "quan-tri|$het|" . caiDat()['matKhau'], khoa()['biMat']); }

function datCookie(string $v, int $het): void
{
    setcookie('hcx27', $v, ['expires' => $het, 'path' => rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/') . '/', 'httponly' => true, 'samesite' => 'Strict',
        'secure' => ($_SERVER['HTTPS'] ?? 'off') !== 'off' && ($_SERVER['HTTPS'] ?? '') !== '']);
}

function canAdmin(): void
{
    $c = is_string($_COOKIE['hcx27'] ?? null) ? $_COOKIE['hcx27'] : '';
    $het = (int) $c;
    if (caiDat()['matKhau'] === '' || $het < time() || !hash_equals(kyPhien($het), $c)) throw new Loi(401, 'Vui lòng đăng nhập.');
}

function dangNhap(array $b): array
{
    $mk = caiDat()['matKhau'];
    if (doDai($mk) < 10) throw new Loi(503, 'Chưa đặt mật khẩu quản trị (ít nhất 10 ký tự) trong tệp rieng/cai-dat.php.');
    gioiHan('dang-nhap', 10, 900);
    if (!is_string($b['matKhau'] ?? null) || !hash_equals($mk, $b['matKhau'])) throw new Loi(401, 'Mật khẩu chưa đúng.');
    $het = time() + PHIEN_GIAY;
    datCookie(kyPhien($het), $het);
    return ['ok' => true];
}

// ---------- Điều phối ----------

function docBody(): array
{
    // Bắt buộc JSON: biểu mẫu từ trang khác không gửi được kiểu này.
    if (strpos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) throw new Loi(415, 'Yêu cầu phải là JSON.');
    $s = (string) file_get_contents('php://input', false, null, 0, 32769);
    if (strlen($s) > 32768) throw new Loi(413, 'Nội dung gửi lên quá dài.');
    $b = json_decode($s, true);
    if (!is_array($b)) throw new Loi(400, 'Dữ liệu không đọc được.');
    return $b;
}

function xuLy()
{
    $viec = is_string($_GET['viec'] ?? null) ? $_GET['viec'] : '';
    $post = $_SERVER['REQUEST_METHOD'] === 'POST';
    if (strpos($viec, 'admin-') === 0) canAdmin();
    if (!$post) switch ($viec) {
        case 'hoi-cho':
            $giu = [];
            foreach (hoi('SELECT g.so, h.trangThai FROM hcx27_gian g JOIN hcx27_ho_so h ON h.id = g.hoSo') as $r) $giu[$r['so']] = $r['trangThai'];
            return cauHinh() + ['dangMo' => dangMo(), 'loaiHinh' => LOAI_HINH, 'daGiu' => (object) $giu];
        case 'admin-ho-so': return tatCaHoSo('DESC');
        case 'admin-excel': xuatExcel(); return null;
    }
    else switch ($viec) {
        case 'dang-ky': return dangKy(docBody());
        case 'tra-cuu':
            $b = docBody();
            gioiHan('tra-cuu', 30, 900);
            $ma = is_string($b['ma'] ?? null) ? strtoupper(trim($b['ma'])) : '';
            $r = hoi('SELECT * FROM hcx27_ho_so WHERE ma = ? AND dienThoai = ?', [$ma, chuanSdt($b['dienThoai'] ?? '') ?? ''])->fetch();
            if (!$r) throw new Loi(404, 'Không tìm thấy hồ sơ. Vui lòng kiểm tra lại mã và số điện thoại.');
            return congKhai($r);
        case 'dang-nhap': return dangNhap(docBody());
        case 'dang-xuat': docBody(); datCookie('', 1); return ['ok' => true];
        case 'admin-cap-nhat': return capNhat(docBody());
    }
    throw new Loi(404, 'Không tìm thấy.');
}

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
try { $kq = xuLy(); }
catch (Throwable $e) {
    $biet = $e instanceof Loi;
    if (!$biet) error_log((string) $e);
    http_response_code($biet ? $e->getCode() : 500);
    $kq = ['loi' => $biet ? $e->getMessage() : 'Máy chủ gặp lỗi. Vui lòng thử lại.'] + ($biet ? $e->them : []);
}
if ($kq !== null) {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($kq, JSON_UNESCAPED_UNICODE);
}

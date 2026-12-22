#!/usr/bin/env bash
# Đẩy web/ lên hosting qua FTP có mã hóa. Không xóa tệp nào trên hosting, không đụng tới hồ sơ đã nhận.
# Biến: FTP_MAY_CHU, FTP_TAI_KHOAN, FTP_MAT_KHAU, FTP_THU_MUC (ví dụ public_html), QUAN_TRI_MAT_KHAU
set -euo pipefail
cd "$(dirname "$0")"
for v in FTP_MAY_CHU FTP_TAI_KHOAN FTP_MAT_KHAU FTP_THU_MUC QUAN_TRI_MAT_KHAU; do
  [ -n "${!v:-}" ] || { echo "Thiếu $v"; exit 1; }
done
[ "${#QUAN_TRI_MAT_KHAU}" -ge 10 ] || { echo "QUAN_TRI_MAT_KHAU cần ít nhất 10 ký tự"; exit 1; }
goi=$(mktemp -d); trap 'rm -rf "$goi"' EXIT
cp -r web/. "$goi"; rm -f "$goi"/rieng/khoa*.php "$goi"/rieng/*.db*
php -r '$f = $argv[1]; $c = require $f; $c["matKhau"] = getenv("QUAN_TRI_MAT_KHAU"); file_put_contents($f, "<?php\nreturn " . var_export($c, true) . ";\n");' "$goi/rieng/cai-dat.php"
export LFTP_PASSWORD="$FTP_MAT_KHAU"
dich="${FTP_THU_MUC%/}/hoi-cho-xuan-2027"
lftp --env-password -u "$FTP_TAI_KHOAN" "$FTP_MAY_CHU" <<L
set cmd:fail-exit true
set ftp:ssl-force true
set ftp:ssl-protect-data true
set net:max-retries 3
set net:timeout 30
${LFTP_THEM:-}
mirror -R --no-perms --parallel=2 "$goi" "$dich"
bye
L
echo "Đã tải lên $dich"

# Nâng cấp phim tiểu sử – Giỗ đầu Cụ Đào Văn Hoan

Script làm việc trực tiếp trên ổ E: của máy anh:

- Đọc file gốc: `E:\08. CÁ NHÂN & GIA ĐÌNH\FAMILY\ĐVH\Tiểu sử Cụ ĐÀO VĂN HOAN.mp4`
- Lưu bản mới cạnh file gốc: `Tiểu sử Cụ ĐÀO VĂN HOAN - Giỗ đầu (bản nâng cấp).mp4`
- File gốc không bị sửa.

## Bản nâng cấp có gì

1. Làm nét hơn: khử nhiễu hạt, nâng lên Full HD 1920×1080, làm sắc nét, tăng nhẹ độ tương phản và màu.
2. Âm thanh: lọc tiếng ù, giảm tiếng xì, đưa âm lượng lời nói về mức chuẩn.
3. Mở đầu 9 giây: "Thành kính tưởng nhớ – Cụ ĐÀO VĂN HOAN – Giỗ đầu – Mất ngày 14 tháng 12 năm 2025 (tức ngày 25 tháng 10 năm Ất Tỵ)".
4. Kết thúc 10 giây: lời tri ân của con cháu nội ngoại.
5. Nhạc nền (nếu có): tự hạ nhỏ khi phim có lời nói, to lên ở phần mở đầu và kết thúc.

## Cách chạy

1. Chép cả thư mục `video-gio-dau` này vào máy (ví dụ vào `E:\08. CÁ NHÂN & GIA ĐÌNH\FAMILY\ĐVH\`).
2. Nếu muốn có nhạc nền: chép một bài nhạc nhẹ (nhạc thiền, sáo trúc, piano buồn...) vào cùng thư mục với video và đặt tên là `nhac_nen.mp3`. Nếu không có file này, script sẽ mở hộp thoại cho anh chọn bài nhạc. Bấm Cancel thì không dùng nhạc.
3. Nên chạy `CHAY_THU_NHANH.bat` trước. Script chỉ xử lý 40 giây đầu phim, mất vài phút, để anh xem chữ và màu.
4. Thấy ổn thì chạy `CHAY.bat` để làm cả phim. Phim dài có thể mất 30–90 phút. Xong việc, thư mục chứa file mới sẽ tự mở.

Lần đầu chạy, nếu máy chưa có ffmpeg thì script tự cài bằng winget (cần Internet).

## Muốn sửa chữ trên phim

Mở `nang_cap_video.ps1` bằng Notepad, sửa các dòng trong phần **CÓ THỂ SỬA**, lưu lại với mã UTF-8 rồi chạy lại.
Trong phần đó còn chỉnh được: âm lượng nhạc nền (`$MusicVolume`), độ dài mở đầu và kết thúc, và chất lượng hình (`$Crf`).

## Lưu ý về ngày giỗ

Cụ mất ngày 14/12/2025 dương lịch, tức 25/10 năm Ất Tỵ.
Nếu gia đình làm giỗ theo âm lịch, giỗ đầu là ngày 25/10 năm Bính Ngọ, tức **thứ Năm 03/12/2026**.

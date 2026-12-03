# =====================================================================
#  NÂNG CẤP VIDEO TIỂU SỬ - GIỖ ĐẦU CỤ ĐÀO VĂN HOAN
#  - Làm nét: khử nhiễu, nâng lên Full HD 1080p, làm sắc nét, chỉnh màu
#  - Thêm màn hình mở đầu tưởng niệm và màn hình kết thúc tri ân
#  - Lồng nhạc nền (tự hạ nhỏ khi có lời nói), chuẩn hoá âm lượng
#  File gốc KHÔNG bị sửa. Bản mới được lưu cạnh file gốc.
# =====================================================================
param(
    [string]$VideoPath = "",
    [string]$MusicPath = "",
    [switch]$ThuNhanh          # chạy thử nhanh: chỉ lấy 40 giây đầu phim
)
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
$Inv = [Globalization.CultureInfo]::InvariantCulture

# ===================== CÓ THỂ SỬA CÁC DÒNG DƯỚI ĐÂY =====================
$DefaultVideo = 'E:\08. CÁ NHÂN & GIA ĐÌNH\FAMILY\ĐVH\Tiểu sử Cụ ĐÀO VĂN HOAN.mp4'

# Màn hình mở đầu (9 giây)
$IntroText = @(
    'THÀNH KÍNH TƯỞNG NHỚ',
    'Cụ ĐÀO VĂN HOAN',
    'Giỗ đầu',
    'Mất ngày 14 tháng 12 năm 2025',
    '(tức ngày 25 tháng 10 năm Ất Tỵ)'
)
# Màn hình kết thúc (10 giây)
$OutroText = @(
    'Con cháu nội ngoại',
    'Thành kính tưởng nhớ',
    'Công ơn sinh thành, dưỡng dục của Cụ',
    'con cháu đời đời ghi nhớ',
    'Giỗ đầu · 2026'
)
$IntroSec    = 9
$OutroSec    = 10
$MusicVolume = 0.35   # âm lượng nhạc nền (0.2 = nhỏ, 0.5 = to)
$Crf         = 17     # chất lượng hình: số càng nhỏ càng đẹp, file càng nặng (16-20)
# ========================================================================

function Say($msg, $color = 'Gray') { Write-Host $msg -ForegroundColor $color }
function Num($x) { return [string]::Format($Inv, '{0:0.###}', [double]$x) }

Add-Type -AssemblyName System.Windows.Forms
function Pick-File($title, $filter) {
    $d = New-Object System.Windows.Forms.OpenFileDialog
    $d.Title = $title
    $d.Filter = $filter
    if ($d.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { return $d.FileName }
    return $null
}

# ---------- 1. Tìm ffmpeg ----------
function Find-Tool($name) {
    $c = Get-Command $name -ErrorAction SilentlyContinue
    if ($c) { return $c.Source }
    $cands = @(
        (Join-Path $PSScriptRoot "$name.exe"),
        "C:\ffmpeg\bin\$name.exe",
        "$env:ProgramFiles\ffmpeg\bin\$name.exe"
    )
    $wg = Join-Path $env:LOCALAPPDATA 'Microsoft\WinGet\Packages'
    if (Test-Path $wg) {
        $cands += Get-ChildItem $wg -Recurse -Filter "$name.exe" -ErrorAction SilentlyContinue |
                  ForEach-Object { $_.FullName }
    }
    foreach ($p in $cands) { if ($p -and (Test-Path $p)) { return $p } }
    return $null
}

$ff = Find-Tool 'ffmpeg'
if (-not $ff) {
    Say 'Chưa có ffmpeg trên máy. Đang cài bằng winget (cần Internet, khoảng 1-2 phút)...' 'Yellow'
    winget install -e --id Gyan.FFmpeg --accept-source-agreements --accept-package-agreements
    $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' +
                [Environment]::GetEnvironmentVariable('Path', 'User')
    $ff = Find-Tool 'ffmpeg'
    if (-not $ff) { throw 'Không cài được ffmpeg. Hãy tắt cửa sổ này, mở lại CHAY.bat; nếu vẫn lỗi, tải ffmpeg tại gyan.dev và chép ffmpeg.exe, ffprobe.exe vào cùng thư mục với script.' }
}
$fp = Join-Path (Split-Path $ff) 'ffprobe.exe'
if (-not (Test-Path $fp)) { $fp = Find-Tool 'ffprobe' }
Say "ffmpeg: $ff"

# ---------- 2. Chọn video và nhạc ----------
if (-not $VideoPath -or -not (Test-Path -LiteralPath $VideoPath)) { $VideoPath = $DefaultVideo }
if (-not (Test-Path -LiteralPath $VideoPath)) {
    Say 'Không thấy video ở đường dẫn mặc định, hãy chọn file video...' 'Yellow'
    $VideoPath = Pick-File 'Chọn video tiểu sử cần nâng cấp' 'Video|*.mp4;*.mov;*.mkv;*.avi;*.wmv;*.mpg;*.m4v|Tất cả|*.*'
    if (-not $VideoPath) { throw 'Chưa chọn video.' }
}
$VideoPath = (Resolve-Path -LiteralPath $VideoPath).ProviderPath
$videoDir  = Split-Path $VideoPath

if (-not $MusicPath) {
    foreach ($dir in @($videoDir, $PSScriptRoot)) {
        $m = Get-ChildItem -LiteralPath $dir -File -ErrorAction SilentlyContinue |
             Where-Object { $_.BaseName -ieq 'nhac_nen' } | Select-Object -First 1
        if ($m) { $MusicPath = $m.FullName; break }
    }
}
if (-not $MusicPath) {
    $MusicPath = Pick-File 'Chọn nhạc nền (bấm Cancel nếu không muốn có nhạc nền)' 'Âm thanh|*.mp3;*.m4a;*.wav;*.aac;*.flac;*.wma|Tất cả|*.*'
}
$useMusic = [bool]($MusicPath -and (Test-Path -LiteralPath $MusicPath))

Say "Video gốc : $VideoPath" 'Cyan'
if ($useMusic) { Say "Nhạc nền  : $MusicPath" 'Cyan' } else { Say 'Nhạc nền  : (không dùng)' 'Cyan' }

# ---------- 3. Đọc thông số video ----------
$json = (& $fp -v error -show_entries 'stream=codec_type,width,height,r_frame_rate,avg_frame_rate,duration:format=duration' -of json "$VideoPath") | Out-String
$info = $json | ConvertFrom-Json
$vs = $info.streams | Where-Object { $_.codec_type -eq 'video' } | Select-Object -First 1
$hasAudio = [bool]($info.streams | Where-Object { $_.codec_type -eq 'audio' })
if (-not $vs) { throw 'File không có hình ảnh (video stream).' }

function Parse-Rate($r) {
    if (-not $r -or $r -eq '0/0') { return 0 }
    $p = $r.Split('/')
    if ($p.Count -eq 2) { return [double]::Parse($p[0], $Inv) / [double]::Parse($p[1], $Inv) }
    return [double]::Parse($r, $Inv)
}
$fps = $vs.avg_frame_rate
$fpsVal = Parse-Rate $fps
if ($fpsVal -lt 10 -or $fpsVal -gt 61) { $fps = $vs.r_frame_rate; $fpsVal = Parse-Rate $fps }
if ($fpsVal -lt 10 -or $fpsVal -gt 61) { $fps = '25'; $fpsVal = 25 }

$durStr = $vs.duration
if (-not $durStr -or $durStr -eq 'N/A') { $durStr = $info.format.duration }
$dur = [double]::Parse($durStr, $Inv)
if ($ThuNhanh) { $dur = [Math]::Min($dur, 40) }
$total = $IntroSec + $dur + $OutroSec

Say ("Thông số  : {0}x{1}, {2:0.##} hình/giây, dài {3}, {4}" -f $vs.width, $vs.height, $fpsVal,
     [TimeSpan]::FromSeconds([Math]::Round($dur)), $(if ($hasAudio) { 'có tiếng' } else { 'không có tiếng' })) 'Cyan'

# ---------- 4. Thư mục tạm: font + chữ ----------
$work = Join-Path $env:TEMP ('giodau_' + [Guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory -Path $work | Out-Null
$fontDir = Join-Path $env:WINDIR 'Fonts'
function Copy-Font($names, $dest) {
    foreach ($n in $names) {
        $p = Join-Path $fontDir $n
        if (Test-Path $p) { Copy-Item $p (Join-Path $work $dest); return }
    }
    throw "Không tìm thấy phông chữ: $($names -join ', ')"
}
Copy-Font @('timesbd.ttf', 'arialbd.ttf') 'f_bold.ttf'
Copy-Font @('times.ttf', 'arial.ttf')     'f_reg.ttf'
Copy-Font @('timesi.ttf', 'ariali.ttf', 'times.ttf') 'f_ital.ttf'

$utf8 = New-Object System.Text.UTF8Encoding($false)
for ($i = 0; $i -lt 5; $i++) {
    [IO.File]::WriteAllText((Join-Path $work ("in{0}.txt" -f ($i + 1))), $IntroText[$i], $utf8)
    [IO.File]::WriteAllText((Join-Path $work ("out{0}.txt" -f ($i + 1))), $OutroText[$i], $utf8)
}

# ---------- 5. Sơ đồ xử lý (filtergraph) ----------
# <<<GRAPH_MAIN
$graph = @'
[0:v]setpts=PTS-STARTPTS,bwdif=mode=send_frame:deint=interlaced,hqdn3d=1.5:1.5:3:3,scale=1920:1080:force_original_aspect_ratio=decrease:flags=lanczos,unsharp=5:5:0.7:5:5:0,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1,eq=contrast=1.04:saturation=1.08,fps={FPS},trim=duration={DUR},setpts=PTS-STARTPTS,format=yuv420p,fade=t=in:st=0:d=1,fade=t=out:st={DUR_FADE}:d=1.2[mv];
[{AIN}]asetpts=PTS-STARTPTS,aresample=48000,aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=60,afftdn=nr=8:nf=-30,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,apad,atrim=0:{DUR},asetpts=PTS-STARTPTS,afade=t=in:d=1,afade=t=out:st={DUR_FADE}:d=1.2[ma];
color=c=0x3b2616:s=1920x1080:r={FPS}:d={INTRO},format=yuv420p,vignette=angle=PI/3[ibg];
color=c=0xC9A55A:s=520x2:r={FPS}:d={INTRO},format=yuva420p,fade=t=in:st=1.0:d=1.4:alpha=1,split=2[il1][il2];
[ibg][il1]overlay=x=(W-w)/2:y=394[ib1];
[ib1][il2]overlay=x=(W-w)/2:y=566[ib2];
[ib2]drawtext=fontfile=f_reg.ttf:textfile=in1.txt:expansion=none:fontsize=44:fontcolor=0xE9CF8B:x=(w-text_w)/2:y=360-ascent:shadowcolor=black@0.5:shadowx=2:shadowy=2:alpha='clip((t-0.4)/1.2,0,1)',
drawtext=fontfile=f_bold.ttf:textfile=in2.txt:expansion=none:fontsize=108:fontcolor=0xF6EDDC:x=(w-text_w)/2:y=520-ascent:shadowcolor=black@0.6:shadowx=3:shadowy=3:alpha='clip((t-1.2)/1.4,0,1)',
drawtext=fontfile=f_ital.ttf:textfile=in3.txt:expansion=none:fontsize=62:fontcolor=0xE9CF8B:x=(w-text_w)/2:y=660-ascent:shadowcolor=black@0.5:shadowx=2:shadowy=2:alpha='clip((t-2.3)/1.2,0,1)',
drawtext=fontfile=f_reg.ttf:textfile=in4.txt:expansion=none:fontsize=42:fontcolor=0xF6EDDC:x=(w-text_w)/2:y=748-ascent:shadowcolor=black@0.5:shadowx=2:shadowy=2:alpha='clip((t-3.1)/1.2,0,1)',
drawtext=fontfile=f_ital.ttf:textfile=in5.txt:expansion=none:fontsize=36:fontcolor=0xD9CDB8:x=(w-text_w)/2:y=806-ascent:shadowcolor=black@0.5:shadowx=2:shadowy=2:alpha='clip((t-3.6)/1.2,0,1)',
fade=t=in:st=0:d=1.2,fade=t=out:st={INTRO_FADE}:d=1.2[iv];
anullsrc=r=48000:cl=stereo,atrim=0:{INTRO}[ia];
color=c=0x3b2616:s=1920x1080:r={FPS}:d={OUTRO},format=yuv420p,vignette=angle=PI/3[obg];
color=c=0xC9A55A:s=420x2:r={FPS}:d={OUTRO},format=yuva420p,fade=t=in:st=1.4:d=1.4:alpha=1[ol1];
[obg][ol1]overlay=x=(W-w)/2:y=534[ob1];
[ob1]drawtext=fontfile=f_ital.ttf:textfile=out1.txt:expansion=none:fontsize=52:fontcolor=0xE9CF8B:x=(w-text_w)/2:y=390-ascent:shadowcolor=black@0.5:shadowx=2:shadowy=2:alpha='clip((t-0.5)/1.2,0,1)',
drawtext=fontfile=f_bold.ttf:textfile=out2.txt:expansion=none:fontsize=84:fontcolor=0xF6EDDC:x=(w-text_w)/2:y=500-ascent:shadowcolor=black@0.6:shadowx=3:shadowy=3:alpha='clip((t-1.3)/1.4,0,1)',
drawtext=fontfile=f_reg.ttf:textfile=out3.txt:expansion=none:fontsize=44:fontcolor=0xF6EDDC:x=(w-text_w)/2:y=620-ascent:shadowcolor=black@0.5:shadowx=2:shadowy=2:alpha='clip((t-2.4)/1.2,0,1)',
drawtext=fontfile=f_reg.ttf:textfile=out4.txt:expansion=none:fontsize=44:fontcolor=0xF6EDDC:x=(w-text_w)/2:y=680-ascent:shadowcolor=black@0.5:shadowx=2:shadowy=2:alpha='clip((t-3.0)/1.2,0,1)',
drawtext=fontfile=f_ital.ttf:textfile=out5.txt:expansion=none:fontsize=38:fontcolor=0xE9CF8B:x=(w-text_w)/2:y=790-ascent:shadowcolor=black@0.5:shadowx=2:shadowy=2:alpha='clip((t-3.8)/1.2,0,1)',
fade=t=in:st=0:d=1.2,fade=t=out:st={OUTRO_FADE}:d=2.5[ov];
anullsrc=r=48000:cl=stereo,atrim=0:{OUTRO}[oa];
[iv][ia][mv][ma][ov][oa]concat=n=3:v=1:a=1[v][a0]
'@
# >>>GRAPH_MAIN
# <<<GRAPH_MUSIC
$graphMusic = @'
[{MIN}]aresample=48000,aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{TOTAL},asetpts=PTS-STARTPTS,volume={MVOL},afade=t=in:d=3,afade=t=out:st={TOTAL_FADE}:d=5[m];
[a0]asplit=2[a1][sc];
[m][sc]sidechaincompress=threshold=0.02:ratio=10:attack=80:release=900[md];
[a1][md]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]
'@
# >>>GRAPH_MUSIC
$graphNoMusic = '[a0]anull[a]'

$ainIdx = '0:a'
$ffArgs = @('-hide_banner', '-y', '-i', $VideoPath)
$nextIn = 1
if (-not $hasAudio) {
    $ffArgs += @('-f', 'lavfi', '-t', (Num $dur), '-i', 'anullsrc=r=48000:cl=stereo')
    $ainIdx = "${nextIn}:a"; $nextIn++
}
if ($useMusic) {
    $ffArgs += @('-stream_loop', '-1', '-i', $MusicPath)
    $minIdx = "${nextIn}:a"; $nextIn++
    $graph = $graph + ";`n" + $graphMusic
} else {
    $graph = $graph + ";`n" + $graphNoMusic
}

$repl = @{
    '{FPS}'        = $fps
    '{DUR}'        = (Num $dur)
    '{DUR_FADE}'   = (Num ($dur - 1.2))
    '{INTRO}'      = (Num $IntroSec)
    '{INTRO_FADE}' = (Num ($IntroSec - 1.2))
    '{OUTRO}'      = (Num $OutroSec)
    '{OUTRO_FADE}' = (Num ($OutroSec - 2.5))
    '{TOTAL}'      = (Num $total)
    '{TOTAL_FADE}' = (Num ($total - 5))
    '{MVOL}'       = (Num $MusicVolume)
    '{AIN}'        = $ainIdx
    '{MIN}'        = $minIdx
}
foreach ($k in $repl.Keys) { if ($repl[$k]) { $graph = $graph.Replace($k, [string]$repl[$k]) } }
[IO.File]::WriteAllText((Join-Path $work 'graph.txt'), ($graph -replace "`r", ''), $utf8)

# ffmpeg 7 trở lên dùng "-/filter_complex <file>", bản cũ dùng "-filter_complex_script <file>"
$verLine = (& $ff -hide_banner -version | Select-Object -First 1)
$major = 7
if ($verLine -match 'version n?(\d+)\.') { $major = [int]$Matches[1] }
$fcOpt = '-/filter_complex'
if ($major -lt 7) { $fcOpt = '-filter_complex_script' }

# ---------- 6. Xuất file ----------
$base = [IO.Path]::GetFileNameWithoutExtension($VideoPath)
$suffix = ' - Giỗ đầu (bản nâng cấp)'
if ($ThuNhanh) { $suffix = ' - Giỗ đầu (bản chạy thử)' }
$out = Join-Path $videoDir ($base + $suffix + '.mp4')
if (Test-Path -LiteralPath $out) {
    $out = Join-Path $videoDir ($base + $suffix + ' ' + (Get-Date -Format 'yyyyMMdd-HHmm') + '.mp4')
}
$preset = 'slow'
if ($ThuNhanh) { $preset = 'veryfast' }

$ffArgs += @($fcOpt, 'graph.txt', '-map', '[v]', '-map', '[a]',
    '-c:v', 'libx264', '-preset', $preset, '-crf', "$Crf", '-tune', 'film',
    '-pix_fmt', 'yuv420p', '-profile:v', 'high',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
    '-t', (Num $total),
    '-metadata', 'title=Tiểu sử Cụ Đào Văn Hoan - Giỗ đầu',
    '-movflags', '+faststart', $out)

Say ''
Say 'Đang xử lý... (phim dài thì có thể mất 30-90 phút, cứ để máy chạy, đừng tắt cửa sổ)' 'Yellow'
$started = Get-Date
Push-Location $work
[Environment]::CurrentDirectory = $work
try {
    & $ff @ffArgs
    $code = $LASTEXITCODE
} finally {
    Pop-Location
    [Environment]::CurrentDirectory = $PSScriptRoot
}
if ($code -ne 0) {
    Say "LỖI: ffmpeg dừng với mã $code. Thư mục tạm để kiểm tra: $work" 'Red'
    exit $code
}
Remove-Item -LiteralPath $work -Recurse -Force -ErrorAction SilentlyContinue

$mins = [Math]::Round(((Get-Date) - $started).TotalMinutes, 1)
Say ''
Say "XONG sau $mins phút. File mới:" 'Green'
Say "  $out" 'Green'
Start-Process explorer.exe -ArgumentList "/select,`"$out`""

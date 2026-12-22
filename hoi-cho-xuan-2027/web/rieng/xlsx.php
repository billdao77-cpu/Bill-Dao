<?php
// Tạo tệp .xlsx một trang tính, mọi ô chữ là chuỗi (giữ số 0 đầu, không chạy công thức).

function taoZip(array $files): string
{
    $than = $muc = '';
    foreach ($files as $ten => $nd) {
        $chung = pack('vvvvvVVVvv', 20, 0x0800, 0, 0, 0x21, crc32($nd), strlen($nd), strlen($nd), strlen($ten), 0);
        $muc .= "PK\x01\x02" . pack('v', 20) . $chung . pack('vvvVV', 0, 0, 0, 0, strlen($than)) . $ten;
        $than .= "PK\x03\x04" . $chung . $ten . $nd;
    }
    $n = count($files);
    return $than . $muc . "PK\x05\x06" . pack('vvvvVVv', 0, 0, $n, $n, strlen($muc), strlen($than), 0);
}

/** $cot: [[tên, độ rộng], ...]; $rows: mảng các mảng giá trị */
function taoXlsx(string $sheet, array $cot, array $rows): string
{
    $esc = fn($s) => htmlspecialchars(preg_replace('/[^\t\n\r\x20-\x{D7FF}\x{E000}-\x{FFFD}\x{10000}-\x{10FFFF}]/u', '', (string) $s), ENT_QUOTES | ENT_XML1, 'UTF-8');
    $o = fn($v, $s) => is_int($v) ? "<c s=\"$s\"><v>$v</v></c>" : "<c s=\"$s\" t=\"inlineStr\"><is><t xml:space=\"preserve\">{$esc($v)}</t></is></c>";
    $hang = fn($r, $s) => '<row>' . implode('', array_map(fn($v) => $o($v, $s), $r)) . '</row>';
    $rong = '';
    foreach ($cot as $i => $c) $rong .= '<col min="' . ($i + 1) . '" max="' . ($i + 1) . "\" width=\"$c[1]\" customWidth=\"1\"/>";
    $dau = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    $m = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
    $r = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    $p = 'http://schemas.openxmlformats.org/package/2006';
    $t = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
    return taoZip([
        '[Content_Types].xml' => "$dau<Types xmlns=\"$p/content-types\"><Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/><Default Extension=\"xml\" ContentType=\"application/xml\"/><Override PartName=\"/xl/workbook.xml\" ContentType=\"$t.sheet.main+xml\"/><Override PartName=\"/xl/worksheets/sheet1.xml\" ContentType=\"$t.worksheet+xml\"/><Override PartName=\"/xl/styles.xml\" ContentType=\"$t.styles+xml\"/></Types>",
        '_rels/.rels' => "$dau<Relationships xmlns=\"$p/relationships\"><Relationship Id=\"rId1\" Type=\"$r/officeDocument\" Target=\"xl/workbook.xml\"/></Relationships>",
        'xl/workbook.xml' => "$dau<workbook xmlns=\"$m\" xmlns:r=\"$r\"><sheets><sheet name=\"{$esc($sheet)}\" sheetId=\"1\" r:id=\"rId1\"/></sheets></workbook>",
        'xl/_rels/workbook.xml.rels' => "$dau<Relationships xmlns=\"$p/relationships\"><Relationship Id=\"rId1\" Type=\"$r/worksheet\" Target=\"worksheets/sheet1.xml\"/><Relationship Id=\"rId2\" Type=\"$r/styles\" Target=\"styles.xml\"/></Relationships>",
        'xl/styles.xml' => "$dau<styleSheet xmlns=\"$m\"><fonts count=\"2\"><font><sz val=\"11\"/><name val=\"Calibri\"/></font><font><b/><sz val=\"11\"/><name val=\"Calibri\"/></font></fonts><fills count=\"2\"><fill><patternFill patternType=\"none\"/></fill><fill><patternFill patternType=\"gray125\"/></fill></fills><borders count=\"1\"><border/></borders><cellStyleXfs count=\"1\"><xf/></cellStyleXfs><cellXfs count=\"2\"><xf xfId=\"0\" applyAlignment=\"1\"><alignment vertical=\"top\" wrapText=\"1\"/></xf><xf xfId=\"0\" fontId=\"1\" applyFont=\"1\"/></cellXfs></styleSheet>",
        'xl/worksheets/sheet1.xml' => "$dau<worksheet xmlns=\"$m\"><sheetViews><sheetView workbookViewId=\"0\"><pane ySplit=\"1\" topLeftCell=\"A2\" activePane=\"bottomLeft\" state=\"frozen\"/></sheetView></sheetViews><cols>$rong</cols><sheetData>" . $hang(array_column($cot, 0), 1) . implode('', array_map(fn($x) => $hang($x, 0), $rows)) . '</sheetData></worksheet>',
    ]);
}

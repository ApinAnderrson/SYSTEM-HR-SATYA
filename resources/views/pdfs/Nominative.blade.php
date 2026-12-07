@php
    $logoPath = public_path('img/Logo.png');
    $logo = is_file($logoPath)
        ? 'data:image/png;base64,' . base64_encode(file_get_contents($logoPath))
        : null;

    // Helper: format a date as "01 Januari 2026", or "--" when empty
    $tgl = fn ($date) => $date
        ? \Carbon\Carbon::parse($date)->locale('id')->translatedFormat('d F Y')
        : '--';

    // Helper: value or "--"
    $v = fn ($value) => filled($value) ? $value : '--';

    $n = $nominative;

    // [label, value, extra class]
    $left = [
        ['NIP',                 $v($n->nip),               ''],
        ['Nama Pegawai',        $v($n->full_name),         'capitalize'],
        ['Tempat Lahir',        $v($n->place_of_birth),    'capitalize'],
        ['Tanggal Lahir',       $tgl($n->date_of_birth),   ''],
        ['Agama',               $v($n->religion),          'capitalize'],
        ['Pendidikan Terakhir', $v($n->highest_education), ''],
        ['Pendidikan Berjalan', $v($n->current_education), ''],
        ['Nama Universitas',    $v($n->university_name),   ''],
        ['Jurusan',             $v($n->major),             ''],
        ['Jabatan',             $v($n->position),          ''],
        ['Nomor Extention',     $v($n->extension_number),  ''],
        ['Departemen',          $v($n->department),        ''],
        ['Tanggal Masuk',       $tgl($n->date_joined),     ''],
        ['Alamat Domisili',     $v($n->domicile_address),  'capitalize'],
        ['Kelurahan Domisili',  $v($n->subdistrict),       'capitalize'],
        ['Kecamatan Domisili',  $v($n->district),          'capitalize'],
        ['Telepon Rumah',       $v($n->home_phone),        ''],
        ['Nomor Handphone',     $v($n->phone_number),      ''],
        ['Golongan Darah',      $v($n->blood_type),        'uppercase'],
    ];

    $right = [
        ['Nomor Whatsapp*',       $v($n->whatsapp_number),          ''],
        ['Email Address',         $v($n->email),                    ''],
        ['Nomor KK',              $v($n->family_card_number),       ''],
        ['Nomor KTP',             $v($n->national_id_number),       ''],
        ['Berlaku Sampai dengan', $v($n->id_card_expiry_date),      ''],
        ['Jenis Kelamin',         $v($n->gender),                   'capitalize'],
        ['No. NPWP',              $v($n->tax_id_number),            ''],
        ['Nama Ibu Kandung',      $v($n->mother_name),              'capitalize'],
        ['Nama Bapak Kandung',    $v($n->father_name),              'capitalize'],
        ['Status Perkawinan',     $v($n->marital_status),           ''],
        ['Nama Istri / Suami',    $v($n->spouse_name),              'capitalize'],
        ['Tgl Lahir Istri/Suami', $tgl($n->spouse_date_of_birth),   ''],
        ['Jumlah Anak',           $n->number_of_children ?: '--',   ''],
        ['Nama Anak Ke-1',        $v($n->child_1_name),             'capitalize'],
        ['Tgl Lahir Anak Ke-1',   $tgl($n->child_1_date_of_birth),  ''],
        ['Nama Anak Ke-2',        $v($n->child_2_name),             'capitalize'],
        ['Tgl Lahir Anak Ke-2',   $tgl($n->child_2_date_of_birth),  ''],
        ['Nama Anak Ke-3',        $v($n->child_3_name),             'capitalize'],
        ['Tgl Lahir Anak Ke-3',   $tgl($n->child_3_date_of_birth),  ''],
    ];

    $rows = max(count($left), count($right));
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Daftar Nominatif Pegawai</title>
    <style>
        @page { size: A4 landscape; margin: 10mm 14mm 8mm 14mm; }

        * { font-family: Helvetica, Arial, sans-serif; font-size: 10px; color: #111; }
        body { margin: 0; padding: 0; }
        table { border-collapse: collapse; }

        /* Header */
        .logo { height: 34px; }
        .brand-name { font-size: 16px; font-weight: bold; color: #D32F2F; }
        .brand-subtitle { font-size: 10px; font-weight: bold; color: #F57C00; }
        .doc-title {
            text-align: center;
            font-size: 13px;
            font-weight: bold;
            text-decoration: underline;
            margin: 10px 0 14px;
        }

        /* Data: one table, 7 columns → left & right rows always line up */
        .data { width: 100%; table-layout: fixed; }
        .data td { padding: 4px 0 2px; vertical-align: bottom; }
        .data .label { width: 12%; white-space: nowrap; }
        .data .colon { width: 2%; text-align: center; }
        .data .value { width: 34%; border-bottom: 1px dotted #555; padding-left: 3px; }
        .data .gap   { width: 4%; }

        .capitalize { text-transform: capitalize; }
        .uppercase  { text-transform: uppercase; }

        /* Footer */
        .footer { width: 100%; margin-top: 18px; table-layout: fixed; }
        .footer > tbody > tr > td { vertical-align: top; }

        .specimen { width: 100%; table-layout: fixed; }
        .specimen th, .specimen td { border: 1px solid #000; }
        .specimen th { padding: 4px; font-size: 9px; font-weight: bold; text-align: center; }
        .specimen td { height: 80px; }

        .city-date { margin-bottom: 70px; }
        .sign-line { border-top: 1px solid #000; padding-top: 4px; }
        .sign-line div { margin-bottom: 2px; }

        /* Notes */
        .notes { margin-top: 14px; font-size: 9px; }
        .notes td { padding: 1px 0; vertical-align: top; font-size: 9px; }
        .notes .nb { width: 24px; font-weight: bold; font-size: 9px; }
    </style>
</head>
<body>

    <!-- Header -->
    <div class="header">
        <div class="logo-box">
            @if ($logo)
                <img src="{{ $logo }}" alt="PT. BPR SATYA Mitra Andalan" style="width:150px; height:auto;">
            @else
                <div>
                    <div class="brand-name">PT. BPR SATYA</div>
                    <div class="brand-subtitle">Mitra Andalan</div>
                </div>
            @endif
        </div>
    </div>

    <div class="doc-title">DAFTAR NOMINATIF PEGAWAI</div>

    {{-- Data --}}
    <table class="data">
        @for ($i = 0; $i < $rows; $i++)
            @php
                $l = $left[$i]  ?? ['', '', ''];
                $r = $right[$i] ?? ['', '', ''];
            @endphp
            <tr>
                <td class="label">{{ $l[0] }}</td>
                <td class="colon">{{ $l[0] ? ':' : '' }}</td>
                <td class="value {{ $l[2] }}">{{ $l[1] }}</td>

                <td class="gap"></td>

                <td class="label">{{ $r[0] }}</td>
                <td class="colon">{{ $r[0] ? ':' : '' }}</td>
                <td class="value {{ $r[2] }}">{{ $r[1] }}</td>
            </tr>
        @endfor
    </table>

    {{-- Specimen & signature --}}
    <table class="footer">
        <tr>
            <td style="width: 48%;">
                <table class="specimen">
                    <tr><th colspan="2">SPECIMENT KARYAWAN</th></tr>
                    <tr><th>TANDA TANGAN</th><th>PARAF</th></tr>
                    <tr><td></td><td></td></tr>
                </table>
            </td>
            <td style="width: 4%;"></td>
            <td style="width: 48%;">
                <div class="city-date">
                    Batam, {{ now()->locale('id')->translatedFormat('d F Y') }}
                </div>
                <div class="sign-line">
                    <div>Nama : <span class="capitalize">{{ $n->full_name ?? '' }}</span></div>
                    <div>Jabatan : {{ $n->position ?? '' }}</div>
                </div>
            </td>
        </tr>
    </table>

    {{-- Notes --}}
    <table class="notes">
        <tr><td class="nb">NB:</td><td>- Harap diisi dengan lengkap dan jelas.</td></tr>
        <tr><td></td><td>- Semua kolom wajib diisi dan data kosong dikasih tanda : --</td></tr>
        <tr><td></td><td>- Lampirkan fotocopy KK, KTP &amp; NPWP Terbaru</td></tr>
    </table>

</body>
</html>

@php
    $user = $leaveRequest->userLeaveRequest;

    // 6-digit date for the boxes: DDMMYY
    $digits = fn ($date) => $date ? \Carbon\Carbon::parse($date)->format('dmy') : '';

    $nama            = $user->name ?? '';
    $jenis_kelamin   = strtolower($user->gender ?? '') === 'pria' ? 'L' : 'P';
    $hirarki         = $user->hierarchy ?? '';
    $lama_cuti       = str_pad((string) $leaveRequest->total_days, 2, '0', STR_PAD_LEFT);
    $tgl_cuti_mulai  = $digits($leaveRequest->start_date);
    $tgl_cuti_sampai = $digits($leaveRequest->return_to_work_date);
    $tgl_efektif     = $digits($leaveRequest->return_to_work_date);
    $keperluan       = $leaveRequest->leave_details ?? '';
    $alamat          = $user->address ?? '';
    $telp            = $user->num_tlp ?? '-';
    $pengganti_nama  = $leaveRequest->substitute->name ?? '-';
    $pengganti_tugas = $leaveRequest->handover_notes ?? '-';
    $leaveType       = strtolower(trim($leaveRequest->leaveType->name ?? ''));
    $tgl_pengajuan   = $leaveRequest->submitted_at
        ? \Carbon\Carbon::parse($leaveRequest->submitted_at)->locale('id')->translatedFormat('j F Y')
        : '';

    $logoPath = public_path('img/Logo.png');
    $logo = is_file($logoPath)
        ? 'data:image/png;base64,' . base64_encode(file_get_contents($logoPath))
        : null;

    // Leave types: [value in DB, label]
    $typesLeft = [
        ['tahunan',    'Cuti Tahunan'],
        ['ibadah',     'Cuti Menunaikan Ibadah Haji'],
        ['melahirkan', 'Cuti Melahirkan'],
        ['keguguran',  'Cuti Keguguran'],
    ];
    $typesRight = [
        ['pernikahan karyawan',        'Cuti Pernikahan Karyawan'],
        ['pernikahan keluarga',        'Cuti Pernikahan Keluarga'],
        ['meninggal anggota keluarga', 'Cuti Meninggalnya Anggota Keluarga'],
        ['lainnya',                    'Lainnya'],
    ];

    // Signature columns: [title, QR image, approval]
    $signers = [
        ['Direkomendasi', $qrCodeRecommend    ?? null, $leaveApprovals[0] ?? null],
        ['Diketahui',     $qrCodeAcknowledged ?? null, $leaveApprovals[1] ?? null],
        ['Disetujui',     $qrCodeApproved     ?? null, $leaveApprovals[2] ?? null],
    ];
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Form Pengajuan Cuti</title>
    <style>
        @page { size: A4 landscape; margin: 8mm 10mm; }

        * { font-family: Helvetica, Arial, sans-serif; font-size: 10.5px; color: #000; }
        body { margin: 0; }
        table { width: 100%; border-collapse: collapse; }
        td, th { padding: 0; vertical-align: middle; }

        /* Header */
        .header td { border-bottom: 2px solid #000; padding-bottom: 6px; }
        .header .logo-cell { width: 25%; }
        .header .title { width: 50%; text-align: center; font-size: 16px; font-weight: bold; }
        .brand-name { font-size: 15px; font-weight: bold; color: #D32F2F; }
        .brand-subtitle { font-size: 9px; font-weight: bold; color: #F57C00; }

        /* Form fields */
        .form { margin: 8px 0; table-layout: fixed; }
        .form > tbody > tr > td { padding: 3px 4px; }
        .form .label { width: 20%; }
        .form .colon { width: 2%; text-align: center; }
        .form .line { border-bottom: 1px solid #000; }
        .form .mid-label { text-align: right; padding-right: 6px; }
        .capitalize { text-transform: capitalize; }

        /* Digit boxes */
        .digits { width: auto; }
        .digits td { width: 6mm; height: 6mm; border: 1px solid #000; text-align: center; font-weight: bold; }
        .digits td.sep { border: 0; width: auto; padding: 0 8px; font-weight: normal; }

        /* Leave type checkboxes */
        .types { border: 1px solid #000; }
        .types .head { text-align: center; border-bottom: 1px solid #000; padding: 4px; }
        .types .col { width: 50%; padding: 5px 8px; vertical-align: top; }
        .checks { border-collapse: separate; border-spacing: 0 3px; }
        .checks td { height: 4mm; padding: 0; vertical-align: middle; }
        .checks td.box {
            width: 4mm;
            border: 1px solid #000;
            text-align: center;
            font-family: DejaVu Sans, sans-serif;
            font-size: 9px;
        }
        .checks td.check-label { padding-left: 6px; }
        .blank-line { display: inline-block; width: 45mm; border-bottom: 1px solid #000; }

        /* Signatures */
        .date { margin: 6px 0 3px; }
        .sig { table-layout: fixed; }
        .sig th, .sig td { border: 1px solid #000; padding: 4px; }
        .sig th { font-weight: normal; text-align: center; }
        .sig .qr { height: 24mm; text-align: center; }
        .sig .qr img { width: 20mm; height: 20mm; }
        .sig .who { vertical-align: top; height: 9mm; }

        /* HR section */
        .hr { margin-top: 6px; width: 45%; }
        .hr td { border: 1px solid #000; padding: 4px; }
        .hr .k { width: 55%; border-right: 0; }
        .hr .v { border-left: 0; }
        .small-box { width: auto; }
        .small-box td { border: 1px solid #000; width: 8mm; height: 5mm; padding: 0; }
        .small-box td.txt { border: 0; width: auto; padding-left: 5px; }
    </style>
</head>
<body>

    {{-- Header --}}
    <table class="header">
        <tr>
            <td class="logo-cell">
                @if ($logo)
                    <img src="{{ $logo }}" alt="PT. BPR SATYA Mitra Andalan" style="width: 140px;">
                @else
                    <div class="brand-name">PT. BPR SATYA</div>
                    <div class="brand-subtitle">Mitra Andalan</div>
                @endif
            </td>
            <td class="title">FORM PENGAJUAN CUTI</td>
            <td style="width: 25%;"></td>
        </tr>
    </table>

    {{-- Applicant information --}}
    <table class="form">
        <colgroup>
            <col style="width: 20%">
            <col style="width: 2%">
            <col style="width: 43%">
            <col style="width: 13%">
            <col style="width: 22%">
        </colgroup>
        <tr>
            <td class="label">Kepada</td>
            <td class="colon">:</td>
            <td colspan="3" class="line">Direksi</td>
        </tr>
        <tr>
            <td class="label">Nama</td>
            <td class="colon">:</td>
            <td class="line capitalize">{{ $nama }}</td>
            <td class="mid-label">
                {{-- Strike through the gender that does NOT apply --}}
                @if ($jenis_kelamin === 'L')
                    L / <s>P</s>
                @else
                    <s>L</s> / P
                @endif
                &nbsp; Jabatan
            </td>
            <td class="line capitalize">{{ $hirarki }}</td>
        </tr>
        <tr>
            <td class="label">Lama Cuti</td>
            <td class="colon">:</td>
            <td colspan="3">
                <table class="digits">
                    <tr>
                        @for ($i = 0; $i < 2; $i++)
                            <td>{{ $lama_cuti[$i] ?? '' }}</td>
                        @endfor
                        <td class="sep">Hari</td>
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td class="label">Tanggal Cuti</td>
            <td class="colon">:</td>
            <td colspan="3">
                <table class="digits">
                    <tr>
                        @for ($i = 0; $i < 6; $i++)
                            <td>{{ $tgl_cuti_mulai[$i] ?? '' }}</td>
                        @endfor
                        <td class="sep">S/D</td>
                        @for ($i = 0; $i < 6; $i++)
                            <td>{{ $tgl_cuti_sampai[$i] ?? '' }}</td>
                        @endfor
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td class="label">Tanggal Efektif Bekerja</td>
            <td class="colon">:</td>
            <td colspan="3">
                <table class="digits">
                    <tr>
                        @for ($i = 0; $i < 6; $i++)
                            <td>{{ $tgl_efektif[$i] ?? '' }}</td>
                        @endfor
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td class="label">Keperluan Cuti</td>
            <td class="colon">:</td>
            <td colspan="3" class="line">{{ $keperluan }}</td>
        </tr>
        <tr>
            <td class="label">Alamat yang bisa dihubungi</td>
            <td class="colon">:</td>
            <td class="line">{{ $alamat }}</td>
            <td class="mid-label">TELP</td>
            <td class="line">{{ $telp }}</td>
        </tr>
        <tr>
            <td colspan="5" style="padding-top: 8px;">Selama Cuti, Pengganti adalah :</td>
        </tr>
        <tr>
            <td class="label">Nama / Jabatan</td>
            <td class="colon">:</td>
            <td class="line capitalize">{{ $pengganti_nama }}</td>
            <td class="mid-label">TUGAS</td>
            <td class="line">{{ $pengganti_tugas }}</td>
        </tr>
    </table>

    {{-- Leave type --}}
    <table class="types">
        <tr>
            <td colspan="2" class="head">
                Beri Tanda <strong style="font-family: DejaVu Sans, sans-serif;">&#10003;</strong> pada Rincian cuti berikut
            </td>
        </tr>
        <tr>
            @foreach ([$typesLeft, $typesRight] as $types)
                <td class="col">
                    <table class="checks">
                        @foreach ($types as [$value, $label])
                            <tr>
                                <td class="box">{!! $leaveType === $value ? '&#10003;' : '&nbsp;' !!}</td>
                                <td class="check-label">
                                    {{ $label }}
                                    @if ($value === 'lainnya')
                                        <span class="blank-line">&nbsp;</span>
                                    @endif
                                </td>
                            </tr>
                        @endforeach
                    </table>
                </td>
            @endforeach
        </tr>
    </table>

    {{-- Signatures --}}
    <div class="date">Batam, {{ $tgl_pengajuan }}</div>
    <table class="sig">
        <tr>
            <th>Pemohon</th>
            @foreach ($signers as [$title])
                <th>{{ $title }}</th>
            @endforeach
        </tr>
        <tr>
            <td class="qr">
                @if (!empty($qrCodeRequester))
                    <img src="{{ $qrCodeRequester }}" alt="QR Code">
                @endif
            </td>
            @foreach ($signers as [$title, $qr, $approval])
                <td class="qr">
                    @if ($approval?->status === 'approved' && $qr)
                        <img src="{{ $qr }}" alt="QR Code">
                    @endif
                </td>
            @endforeach
        </tr>
        <tr>
            <td class="who capitalize">Nama : {{ $nama }}<br>Jabatan : {{ $hirarki }}</td>
            @foreach ($signers as [$title, $qr, $approval])
                <td class="who capitalize">
                    Nama : {{ $approval?->approver?->name ?? '' }}<br>
                    Jabatan : {{ $approval?->approver?->position_name ?? '' }}
                </td>
            @endforeach
        </tr>
    </table>

    {{-- HR section --}}
    <table class="hr">
        @foreach (['Sisa Cuti Tahunan', 'Lama Cuti', 'Total Sisa Cuti Tahunan'] as $hrLabel)
            <tr>
                <td class="k">{{ $hrLabel }}</td>
                <td class="v">
                    <table class="small-box">
                        <tr><td></td><td></td><td class="txt">Hari</td></tr>
                    </table>
                </td>
            </tr>
        @endforeach
    </table>

</body>
</html>

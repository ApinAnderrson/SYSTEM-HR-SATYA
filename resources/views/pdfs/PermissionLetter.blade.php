@php
    $requester = $permissionRequest->userPermissionRequest ?? null;

    // Approvals by stage
    $acknowledged = $permissionApproval->firstWhere('stage', 'acknowledged');
    $approved     = $permissionApproval->firstWhere('stage', 'approved');
    $hrd          = $permissionApproval->firstWhere('stage', 'hrd');

    // Safe parsers
    $parse = static function ($value) {
        if (!$value) return null;
        try { return \Carbon\Carbon::parse($value); } catch (\Throwable $e) { return null; }
    };
    $fmt = fn ($value, $format) => ($d = $parse($value)) ? $d->format($format) : '';

    // Boxes: date = DDMMYY (6), time = HHMM (4)
    $dateFrom = $fmt($permissionRequest->permission_date_from, 'dmy');
    $dateTo   = $fmt($permissionRequest->permission_date_to, 'dmy');
    $timeFrom = $fmt($permissionRequest->permission_time_from, 'Hi');
    $timeTo   = $fmt($permissionRequest->permission_time_to, 'Hi');

    $gender = strtolower($requester->gender ?? '');

    $tglPengajuan = ($d = $parse($permissionRequest->created_at))
        ? $d->locale('id')->translatedFormat('j F Y')
        : '';

    $hrdDate = ($hrd?->status === 'approved' && ($d = $parse($hrd->updated_at ?? null)))
        ? $d->locale('id')->translatedFormat('j F Y')
        : '';

    // Signature columns: [title, QR, approval or null, name, position/extra line]
    $signers = [
        [
            'title' => 'Pemohon',
            'qr'    => $qrCodeRequester ?? null,
            'show'  => true,
            'name'  => $requester->name ?? '',
            'line2' => 'Jabatan : ' . ($requester->position_name ?? ''),
        ],
        [
            'title' => 'Diketahui',
            'qr'    => $qrCodeAcknowledged ?? null,
            'show'  => $acknowledged?->status === 'approved',
            'name'  => $acknowledged?->approvedId?->name ?? '',
            'line2' => 'Jabatan : ' . ($acknowledged?->approvedId?->position_name ?? ''),
        ],
        [
            'title' => 'Disetujui',
            'qr'    => $qrCodeApproved ?? null,
            'show'  => $approved?->status === 'approved',
            'name'  => $approved?->approvedId?->name ?? '',
            'line2' => 'Jabatan : ' . ($approved?->approvedId?->position_name ?? ''),
        ],
        [
            'title' => 'HRD',
            'qr'    => $qrCodeHRD ?? null,
            'show'  => $hrd?->status === 'approved',
            'name'  => $hrd?->approvedId?->name ?? '',
            'line2' => 'Tanggal : ' . $hrdDate,
        ],
    ];

    $logoPath = public_path('img/Logo.png');
    $logo = is_file($logoPath)
        ? 'data:image/png;base64,' . base64_encode(file_get_contents($logoPath))
        : null;
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Form Pengajuan Izin</title>
    <style>
        @page { size: A4 landscape; margin: 10mm 12mm; }

        * { font-family: Helvetica, Arial, sans-serif; font-size: 11px; color: #000; }
        body { margin: 0; }
        table { width: 100%; border-collapse: collapse; }
        td, th { padding: 0; vertical-align: middle; font-weight: normal; }

        /* Header */
        .header td { border-bottom: 2px solid #000; padding-bottom: 6px; }
        .header .title { text-align: center; font-size: 17px; font-weight: bold; }
        .brand-name { font-size: 15px; font-weight: bold; color: #D32F2F; }
        .brand-subtitle { font-size: 9px; font-weight: bold; color: #F57C00; }

        /* Fields */
        .form { margin: 10px 0 6px; table-layout: fixed; }
        .form > tbody > tr > td { padding: 8px 4px; }
        .form .colon { text-align: center; }
        .form .line { border-bottom: 1px solid #000; }
        .form .mid-label { text-align: right; padding-right: 8px; white-space: nowrap; }
        .capitalize { text-transform: capitalize; }

        /* Digit boxes */
        .digits { width: auto; }
        .digits td { width: 7mm; height: 7mm; border: 1px solid #000; text-align: center; font-size: 12px; font-weight: bold; }
        .digits td.colon-cell { border: 0; width: 4mm; }
        .digits td.sep { border: 0; width: auto; padding: 0 12px; font-size: 11px; font-weight: normal; }

        /* Signatures */
        .date { margin: 10px 0 4px; }
        .sig { table-layout: fixed; }
        .sig th, .sig td { border: 1px solid #000; padding: 4px 6px; }
        .sig th { text-align: center; font-size: 12px; font-weight: bold; }
        .sig .qr { height: 26mm; text-align: center; }
        .sig .qr img { width: 22mm; height: 22mm; }
        .sig .detail { height: 6mm; }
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

    {{-- Fields --}}
    <table class="form">
        {{-- First row sets the column widths (dompdf ignores <colgroup>) --}}
        <tr>
            <td style="width: 18%;">Kepada</td>
            <td class="colon" style="width: 2%;">:</td>
            <td class="line capitalize" style="width: 42%;">{{ $approved?->approvedId?->name ?? '' }}</td>
            <td style="width: 13%;"></td>
            <td style="width: 25%;"></td>
        </tr>
        <tr>
            <td>Nama</td>
            <td class="colon">:</td>
            <td class="line capitalize">{{ $requester->name ?? '' }}</td>
            <td class="mid-label">
                {{-- Strike through the gender that does NOT apply --}}
                @if ($gender === 'pria')
                    L / <s>P</s>
                @elseif ($gender === 'perempuan')
                    <s>L</s> / P
                @else
                    L / P
                @endif
                &nbsp;&nbsp; Jabatan
            </td>
            <td class="line">{{ $requester->position_name ?? '' }}</td>
        </tr>
        <tr>
            <td>Tanggal Izin</td>
            <td class="colon">:</td>
            <td colspan="3">
                <table class="digits">
                    <tr>
                        @for ($i = 0; $i < 6; $i++)
                            <td>{{ $dateFrom[$i] ?? '' }}</td>
                        @endfor
                        <td class="sep">S/D</td>
                        @for ($i = 0; $i < 6; $i++)
                            <td>{{ $dateTo[$i] ?? '' }}</td>
                        @endfor
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td>Jam</td>
            <td class="colon">:</td>
            <td colspan="3">
                <table class="digits">
                    <tr>
                        @for ($i = 0; $i < 4; $i++)
                            <td>{{ $timeFrom[$i] ?? '' }}</td>
                            @if ($i === 1)
                                <td class="colon-cell">:</td>
                            @endif
                        @endfor
                        <td class="sep">S/D</td>
                        @for ($i = 0; $i < 4; $i++)
                            <td>{{ $timeTo[$i] ?? '' }}</td>
                            @if ($i === 1)
                                <td class="colon-cell">:</td>
                            @endif
                        @endfor
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td>Keperluan Izin</td>
            <td class="colon">:</td>
            <td colspan="3" class="line">{{ $permissionRequest->purpose_of_permission ?? '' }}</td>
        </tr>
        <tr>
            <td>Alamat yang bisa dihubungi</td>
            <td class="colon">:</td>
            <td class="line">{{ $permissionRequest->address ?? '' }}</td>
            <td class="mid-label">TELP</td>
            <td class="line">{{ $permissionRequest->telp_num ?? '' }}</td>
        </tr>
    </table>

    {{-- Signatures --}}
    <div class="date">Batam, {{ $tglPengajuan }}</div>
    <table class="sig">
        <tr>
            @foreach ($signers as $s)
                <th>{{ $s['title'] }}</th>
            @endforeach
        </tr>
        <tr>
            @foreach ($signers as $s)
                <td class="qr">
                    @if ($s['show'] && $s['qr'])
                        <img src="{{ $s['qr'] }}" alt="QR Code">
                    @endif
                </td>
            @endforeach
        </tr>
        <tr>
            @foreach ($signers as $s)
                <td class="detail capitalize">Nama : {{ $s['name'] }}</td>
            @endforeach
        </tr>
        <tr>
            @foreach ($signers as $s)
                <td class="detail">{{ $s['line2'] }}</td>
            @endforeach
        </tr>
    </table>

</body>
</html>

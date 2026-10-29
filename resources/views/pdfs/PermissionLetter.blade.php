@php
    /* Sesuaikan HANYA pemetaan ini dengan kolom/relasi model Anda.
       Nama kolom berikut adalah contoh, bukan hasil pembacaan schema database. */
    $form = [
        'recipient' => data_get($permissionRequest, 'recipient', ''),
        'name' => data_get($permissionRequest, 'user.name', ''),
        'gender' => data_get($permissionRequest, 'user.gender', ''),
        'position' => data_get($permissionRequest, 'user.position', ''),
        'start_date' => data_get($permissionRequest, 'start_date'),
        'end_date' => data_get($permissionRequest, 'end_date'),
        'start_time' => data_get($permissionRequest, 'start_time'),
        'end_time' => data_get($permissionRequest, 'end_time'),
        'reason' => data_get($permissionRequest, 'reason', ''),
        'address' => data_get($permissionRequest, 'contact_address', ''),
        'phone' => data_get($permissionRequest, 'phone', ''),
        'submitted_at' => data_get($permissionRequest, 'created_at'),
    ];

    // Sesuaikan kolom role dan nilainya dengan alur persetujuan Anda.
    // Jangan gunakan urutan koleksi sebagai penentu jabatan penandatangan.
    $approvalByRole = collect($permissionApproval)->keyBy('role');
    $signers = [];
    foreach (['supervisor', 'manager', 'director', 'hrd'] as $role) {
        $approval = $approvalByRole->get($role);
        $signers[$role] = [
            'name' => data_get($approval, 'user.name', ''),
            'position' => data_get($approval, 'user.position', ''),
            'date' => data_get($approval, 'approved_at'),
        ];
    }

    // Parsing defensif: nilai kosong/tidak valid ditampilkan sebagai kolom kosong.
    $formatDate = static function ($value, $format = 'd/m/Y') {
        if (!$value) return '';
        try {
            return \Carbon\Carbon::parse($value)->format($format);
        } catch (\Throwable $exception) {
            return '';
        }
    };
    $formatTime = static function ($value) {
        if (!$value) return '  :  ';
        try {
            return \Carbon\Carbon::parse($value)->format('H:i');
        } catch (\Throwable $exception) {
            return '  :  ';
        }
    };
    $dateStart = $formatDate($form['start_date'], 'dmy');
    $dateEnd = $formatDate($form['end_date'], 'dmy');
    $timeStart = $formatTime($form['start_time']);
    $timeEnd = $formatTime($form['end_time']);

    // Letakkan logo asli pada public/images/logo-bpr-satya.png.
    // Data URI memastikan logo tidak bergantung pada akses HTTP saat render PDF.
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
        @page { size: A4 landscape; margin: 8mm; }
        * { box-sizing: border-box; }
        html, body { margin: 0; padding: 0; }
        body { font-family: "Times New Roman", Times, serif; font-size: 12pt; color: #000; }
        .sheet { width: 100%; padding: 3mm 0 6mm; }
        table { width: 100%; border-collapse: collapse; table-layout: fixed; }
        td, th { font-weight: normal; vertical-align: middle; }
        .header { margin-bottom: 1mm; }
        .header td { height: 15mm; }
        .brand { padding-left: 2mm; }
        .brand img { display: block; width: 59mm; height: auto; max-height: 14mm; }
        .brand-name { font-family: Arial, sans-serif; font-weight: bold; font-size: 16pt; }
        .brand-subtitle { font-family: Arial, sans-serif; font-size: 9pt; }
        .title { text-align: center; font-size: 16pt; }
        .fields td { padding: 2mm 1mm; height: 14mm; }
        .label { width: 23%; }
        .colon { width: 2%; text-align: center; }
        .line { display: block; min-height: 7mm; border-bottom: 1.3pt solid #000; padding: 0 1mm 1mm; overflow-wrap: anywhere; }
        .line2 { display: block; min-height: 7mm; border-bottom: 1.3pt solid #000; padding: 0 1mm 1mm; overflow-wrap: anywhere; text-transform: capitalize }
        .inline td { padding: 0 1mm; height: auto; }
        .inline-label { text-align: center; white-space: nowrap; }
        .digits td { padding: 0; height: 7mm; border: 1.3pt solid #000; text-align: center; font-size: 13pt; }
        .place { padding: 3mm 1mm 0; min-height: 10mm; }
        .signatures { margin-top: 0; }
        .signatures > tbody > tr > td { padding: 0; vertical-align: top; }
        .signature th, .signature td { border: 1.3pt solid #000; padding: 1mm; }
        .signature th { height: 7mm; text-align: center; font-size: 14pt; }
        .signature .sign-space { height: 21mm; align-content: center; text-align:center;}
        .signature .details { height: 7mm; font-size: 10pt; overflow-wrap: anywhere;  text-transform: capitalize; }
        .signature, .signatures { break-inside: avoid; page-break-inside: avoid; }
    </style>
</head>
<body>
@php
    $requester = $permissionRequest->userPermissionRequest ?? null;

    // dd($requester);

    $dateFrom = $permissionRequest->permission_date_from
        ? \Carbon\Carbon::parse($permissionRequest->permission_date_from)->format('dmY')
        : '';
    $dateTo = $permissionRequest->permission_date_to
        ? \Carbon\Carbon::parse($permissionRequest->permission_date_to)->format('dmY')
        : '';

    $timeFrom = $permissionRequest->permission_time_from
        ? \Carbon\Carbon::parse($permissionRequest->permission_time_from)->format('Hi')
        : '';
    $timeTo = $permissionRequest->permission_time_to
        ? \Carbon\Carbon::parse($permissionRequest->permission_time_to)->format('Hi')
        : '';

    $dateFrom = str_pad($dateFrom, 8, ' ', STR_PAD_LEFT);
    $dateTo = str_pad($dateTo, 8, ' ', STR_PAD_LEFT);
    $timeFrom = str_pad($timeFrom, 4, ' ', STR_PAD_LEFT);
    $timeTo = str_pad($timeTo, 4, ' ', STR_PAD_LEFT);

    $approvals = $permissionRequest->permissionApprovals ?? collect();
    $acknowledged = $permissionApproval->firstWhere('stage', 'acknowledged');
    $approved = $permissionApproval->firstWhere('stage', 'approved');
    $hrd = $permissionApproval->firstWhere('stage', 'hrd');
    // dd($permissionApproval);
@endphp

<main class="sheet">
    <table class="header">
        <colgroup><col style="width:25%"><col style="width:50%"><col style="width:25%"></colgroup>
        <tr>
            <td class="brand">
                @if ($logo)
                    <img
                        src="{{ $logo }}"
                        alt="PT. BPR SATYA Mitra Andalan"
                    />
                @endif
            </td>
            <td class="title">FORM PENGAJUAN IZIN</td>
            <td></td>
        </tr>
    </table>

    <table class="fields">
        <colgroup><col class="label"><col class="colon"><col style="width:75%"></colgroup>
        <tr>
            <td>Kepada</td><td class="colon">:</td>
            <td>
                <div class="line2" style="width:46%">
                    {{ $approved->approvedId->name }}
                </div>
            </td>
        </tr>
        <tr>
            <td>Nama</td><td class="colon">:</td>
            <td>
                <table class="inline">
                    <colgroup><col style="width:38%"><col style="width:8%"><col style="width:9%"><col style="width:45%"></colgroup>
                    <tr>
                        <td><span class="line2">{{ $requester->name ?? '' }}</span></td>
                        <td class="inline-label">L/P {{ $form['gender'] }}</td>
                        <td class="inline-label">Jabatan</td>
                        <td><span class="line">{{ $requester->position_name ?? '' }}</span></td>
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td>Tanggal Izin</td><td class="colon">:</td>
            <td>
                <table class="inline">
                    <colgroup><col style="width:46%"><col style="width:8%"><col style="width:46%"></colgroup>
                    <tr>
                        <td>
                            <table class="digits">
                                <tr>
                                    @for ($i = 0; $i < 6; $i++)
                                        <td>
                                            {{ $dateFrom[$i] ?? '' }}
                                        </td>
                                    @endfor
                                </tr>
                            </table>
                        </td>
                        <td class="inline-label">S/D</td>
                        <td><table class="digits"><tr>@for ($i = 0; $i < 6; $i++)<td>{{ $dateTo[$i] ?? '' }}</td>@endfor</tr></table></td>
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td>Jam</td><td class="colon">:</td>
            <td>
                <table class="inline">
                    <colgroup><col style="width:46%"><col style="width:8%"><col style="width:46%"></colgroup>
                    <tr>
                        <td>
                            <table class="digits" style="width:84%">
                                <tr>
                                    @for ($i = 0; $i < 4; $i++)
                                        {{-- @if ($i != 2) --}}
                                            <td>
                                                {{ $timeFrom[$i] ?? '' }}
                                            </td>
                                        {{-- @endif --}}
                                        @if ($i == 1)
                                            <td>
                                                :
                                            </td>
                                        @endif
                                    @endfor
                                </tr>
                            </table>
                        </td>
                        <td class="inline-label">S/D</td>
                        <td>
                            <table class="digits" style="width:84%">
                                <tr>
                                    @for ($i = 0; $i < 4; $i++)
                                        <td>
                                            {{ $timeTo[$i] ?? '' }}
                                        </td>
                                        @if ($i == 1)
                                            <td>
                                                :
                                            </td>
                                        @endif
                                    @endfor
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td>Keperluan Izin</td><td class="colon">:</td>
            <td><div class="line">{{ $permissionRequest->purpose_of_permission }}</div></td>
        </tr>
        <tr>
            <td>Alamat yang bisa dihubungi</td><td class="colon">:</td>
            <td>
                <table class="inline">
                    <colgroup><col style="width:46%"><col style="width:8%"><col style="width:46%"></colgroup>
                    <tr>
                        <td><span class="line">{{ $permissionRequest->address }}</span></td>
                        <td class="inline-label">TELP</td>
                        <td><span class="line">{{ $permissionRequest->telp_num }}</span></td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>

    <div class="place">BATAM, {{ $formatDate($form['submitted_at'], 'd/m/Y') }}</div>
    <table class="signatures">
        <colgroup><col style="width:23%"><col style="width:2%"><col style="width:52%"><col style="width:6%"><col style="width:17%"></colgroup>
        <tr>
            <td>
                <table class="signature">
                    <tr><th>Pemohon</th></tr>
                    <tr>
                        <td class="sign-space">
                            {{-- @if ( $qrCodeRequester && $approved->status == 'approved') --}}
                                <img
                                    src="{{ $qrCodeRequester }}"
                                    alt="QR Code"
                                    style="width: 20mm; height: 20mm;"
                                >
                            {{-- @endif --}}
                        </td>
                    </tr>
                    <tr><td class="details">Nama : {{ $requester->name }}</td></tr>
                    <tr><td class="details">Jabatan : {{ $requester->position_name }}</td></tr>
                </table>
            </td>
            <td>
                
            </td>
            <td>
                <table class="signature">
                    <tr><th>Diketahui</th><th>Disetujui</th></tr>
                    <tr>
                        <td class="sign-space">
                            @if ( $qrCodeAcknowledged && $acknowledged->status == 'approved')
                                <img
                                    src="{{ $qrCodeAcknowledged }}"
                                    alt="QR Code"
                                    style="width: 20mm; height: 20mm;"
                                >
                            @endif
                        </td>
                        <td class="sign-space">
                            @if ( $qrCodeApproved && $approved->status == 'approved')
                                <img
                                    src="{{ $qrCodeApproved }}"
                                    alt="QR Code"
                                    style="width: 20mm; height: 20mm;"
                                >
                            @endif
                        </td>
                    </tr>
                    <tr>
                        {{-- @foreach (['supervisor', 'director'] as $role) --}}
                            <td class="details">Nama : {{ $acknowledged->approvedId->name ?? '' }}</td>
                            <td class="details">Nama : {{ $approved->approvedId->name ?? '' }}</td>
                        {{-- @endforeach --}}
                    </tr>
                    <tr>
                        {{-- @foreach (['supervisor', 'director'] as $role) --}}
                            <td class="details">Jabatan : {{ $acknowledged->approvedId->position_name }}</td>
                            <td class="details">Jabatan : {{ $approved->approvedId->position_name }}</td>
                        {{-- @endforeach --}}
                    </tr>
                </table>
            </td>
            <td></td>
            <td>
                <table class="signature">
                    <tr><th>HRD</th></tr>
                    <tr>
                        <td class="sign-space">
                            @if ( $qrCodeHRD && $hrd->status == 'approved')
                                <img
                                    src="{{ $qrCodeHRD }}"
                                    alt="QR Code"
                                    style="width: 20mm; height: 20mm;"
                                >
                            @endif
                        </td>
                    </tr>
                    <tr><td class="details">Nama : {{ $hrd->approvedId->name }}</td></tr>
                    <tr><td class="details">Tanggal : {{ $hrd->approvedId->position_name }}</td></tr>
                </table>
            </td>
        </tr>
    </table>
</main>
</body>
</html>

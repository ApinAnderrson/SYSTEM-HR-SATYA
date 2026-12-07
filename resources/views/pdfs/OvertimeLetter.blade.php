@php
    $parse = static function ($value) {
        if (!$value) return null;
        try { return \Carbon\Carbon::parse($value); } catch (\Throwable $e) { return null; }
    };

    // ⚠️ Check these column names against your overtime_requests table
    $overtimeDate = $parse(data_get($overtimeRequest, 'date') ?? data_get($overtimeRequest, 'overtime_date'));
    $start        = $parse(data_get($overtimeRequest, 'start_time'));
    $end          = $parse(data_get($overtimeRequest, 'end_time'));
    $tasks        = data_get($overtimeRequest, 'task_description', '');
    $issuedDate   = $parse(data_get($overtimeRequest, 'created_at'));

    $days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    $day  = $overtimeDate ? $days[$overtimeDate->dayOfWeek] : '';
    $date = $overtimeDate ? $overtimeDate->locale('id')->translatedFormat('j F Y') : '';

    // Approvals by stage
    $assigner     = $overtimeApprovals->firstWhere('approver_stage', 'assigner');
    $officer      = $overtimeApprovals->firstWhere('approver_stage', 'officer');
    $acknowledged = $overtimeApprovals->firstWhere('approver_stage', 'acknowledged');
    $approved     = $overtimeApprovals->firstWhere('approver_stage', 'approved');

    // Signature columns
    $signers = [
        ['heading' => 'Dibuat oleh,<br>Pemberi Tugas', 'qr' => $qrCodeAssigner ?? null,     'approval' => $assigner],
        ['heading' => 'Petugas',                       'qr' => $qrCodeOfficer ?? null,      'approval' => $officer],
        ['heading' => 'Mengetahui',                    'qr' => $qrCodeAcknowledged ?? null, 'approval' => $acknowledged],
        ['heading' => 'Menyetujui',                    'qr' => $qrCodeApproved ?? null,     'approval' => $approved],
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
    <title>Surat Perintah Lembur</title>
    <style>
        @page { size: A4 landscape; margin: 10mm 14mm; }

        * { font-family: Helvetica, Arial, sans-serif; font-size: 12px; color: #000; }
        body { margin: 0; }
        table { width: 100%; border-collapse: collapse; }
        td { padding: 0; vertical-align: bottom; }

        /* Header */
        .header td { border-bottom: 2px solid #000; padding-bottom: 6px; vertical-align: middle; }
        .header .title { text-align: center; font-size: 18px; font-weight: bold; }
        .brand-name { font-size: 15px; font-weight: bold; color: #D32F2F; }
        .brand-subtitle { font-size: 9px; font-weight: bold; color: #F57C00; }

        p { margin: 0; }
        .intro { margin-top: 18px; line-height: 1.5; }
        .instruction { margin: 18px 0 6px; }

        /* Underlined fields */
        .fields { table-layout: fixed; }
        .fields td { padding: 6px 4px 3px; }
        .fields .colon { text-align: center; }
        .fields .mid { text-align: center; }
        .line { border-bottom: 1px solid #000; }
        .capitalize { text-transform: capitalize; }

        /* Tasks */
        .task-label { margin-top: 18px; }
        .task-content {
            margin-top: 6px;
            min-height: 14mm;
            padding: 4px 4px 6px;
            border-bottom: 1px solid #000;
            line-height: 1.5;
            text-align: justify;
        }

        /* Signatures */
        .place { margin-top: 18px; }
        .sig { margin-top: 8px; table-layout: fixed; }
        .sig td { text-align: center; vertical-align: top; }
        .sig .heading { height: 11mm; vertical-align: bottom; padding-bottom: 2px; }
        .sig .space { height: 24mm; vertical-align: middle; }
        .sig .space img { width: 21mm; height: 21mm; }
        .sig .name { border-bottom: 1px solid #000; padding: 0 4px 3px; text-transform: capitalize; }
        .sig .position { padding-top: 3px; font-size: 10px; }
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

    <p class="intro">Dengan Hormat,<br>Bersama ini diharap dan ditugaskan kepada :</p>

    {{-- Officer --}}
    <table class="fields">
        <tr>
            <td style="width: 10%;">Nama</td>
            <td class="colon" style="width: 2%;">:</td>
            <td class="line capitalize" style="width: 40%;">{{ $officer?->approverId?->name ?? '' }}</td>
            <td class="mid" style="width: 10%;">Jabatan</td>
            <td class="line" style="width: 38%;">{{ $officer?->approverId?->position_name ?? '' }}</td>
        </tr>
    </table>

    <p class="instruction">Untuk melaksanakan kerja lembur pada :</p>

    {{-- Schedule --}}
    <table class="fields" style="width: 70%;">
        <tr>
            <td style="width: 14%;">Hari</td>
            <td class="colon" style="width: 3%;">:</td>
            <td class="line" style="width: 25%;">{{ $day }}</td>
            <td class="mid" style="width: 14%;">Tanggal</td>
            <td class="line" style="width: 44%;">{{ $date }}</td>
        </tr>
        <tr>
            <td>Pukul</td>
            <td class="colon">:</td>
            <td class="line">{{ $start?->format('H:i') ?? '' }}</td>
            <td class="mid">s/d</td>
            <td>
                <table><tr>
                    <td class="line" style="width: 57%; padding: 6px 4px 3px;">{{ $end?->format('H:i') ?? '' }}</td>
                    <td style="width: 43%;"></td>
                </tr></table>
            </td>
        </tr>
    </table>

    {{-- Tasks --}}
    <p class="task-label">Adapun tugas pekerjaan yang harus dilaksanakan adalah :</p>
    <div class="task-content">{!! nl2br(e($tasks)) !!}</div>

    {{-- Signatures --}}
    <p class="place">Batam, {{ $issuedDate ? $issuedDate->locale('id')->translatedFormat('j F Y') : '' }}</p>
    <table class="sig">
        <tr>
            @foreach ($signers as $i => $s)
                @if ($i > 0)<td style="width: 4%;"></td>@endif
                <td class="heading" style="width: 22%;">{!! $s['heading'] !!}</td>
            @endforeach
        </tr>
        <tr>
            @foreach ($signers as $i => $s)
                @if ($i > 0)<td></td>@endif
                <td class="space">
                    @if ($s['qr'] && $s['approval']?->status === 'approved')
                        <img src="{{ $s['qr'] }}" alt="QR Code">
                    @endif
                </td>
            @endforeach
        </tr>
        <tr>
            @foreach ($signers as $i => $s)
                @if ($i > 0)<td></td>@endif
                <td class="name">{{ $s['approval']?->approverId?->name ?? '' }}</td>
            @endforeach
        </tr>
        <tr>
            @foreach ($signers as $i => $s)
                @if ($i > 0)<td></td>@endif
                <td class="position">{{ $s['approval']?->approverId?->position_name ?? '' }}</td>
            @endforeach
        </tr>
    </table>

</body>
</html>

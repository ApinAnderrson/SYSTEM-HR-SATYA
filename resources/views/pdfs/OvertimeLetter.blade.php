@php
    /* Contoh pemetaan: sesuaikan nama variabel, kolom, dan relasi dengan model Anda.
       Controller dapat mengirim $overtimeRequest dan $overtimeApproval ke view ini.
       Semua kolom tetap kosong bila datanya belum tersedia. */
    $requestData = $overtimeRequest ?? null;
    $form = [
        'name' => data_get($requestData, 'user.name', ''),
        'position' => data_get($requestData, 'user.position', ''),
        'date' => data_get($requestData, 'overtime_date'),
        'start_time' => data_get($requestData, 'start_time'),
        'end_time' => data_get($requestData, 'end_time'),
        'tasks' => data_get($requestData, 'task_description', ''),
        'issued_at' => data_get($requestData, 'created_at'),
        'assigner_name' => data_get($requestData, 'assigner.name', ''),
    ];

    // Sesuaikan kolom role dan nilai supervisor/manager dengan model persetujuan.
    $approvalByRole = collect($overtimeApproval ?? [])->keyBy('role');
    $signers = [
        'assigner' => $form['assigner_name'],
        'employee' => $form['name'],
        'acknowledged' => data_get($approvalByRole->get('supervisor'), 'user.name', ''),
        'approved' => data_get($approvalByRole->get('manager'), 'user.name', ''),
    ];

    $parseDate = static function ($value) {
        if (!$value) return null;
        try {
            return \Carbon\Carbon::parse($value);
        } catch (\Throwable $exception) {
            return null;
        }
    };
    $overtimeDate = $parseDate($form['date']);
    $issuedDate = $parseDate($form['issued_at']);
    $days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    $day = $overtimeDate ? $days[$overtimeDate->dayOfWeek] : '';
    $date = $overtimeDate ? \Carbon\Carbon::parse($overtimeDate)->locale('id')->translatedFormat('j F Y') : '';
    $start = $parseDate($form['start_time']);
    $end = $parseDate($form['end_time']);

    // Logo asli: public/images/logo-bpr-satya.png.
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
        @page { size: A4 landscape; margin: 8mm; }
        * { box-sizing: border-box; }
        html, body { margin: 0; padding: 0; }
        body { font-family: "Times New Roman", Times, serif; color: #000; font-size: 16pt; line-height: 1.18; }
        .sheet { width: 100%;  }
        table { width: 100%; border-collapse: collapse; table-layout: fixed; }
        td { vertical-align: middle; padding: 0; }
        .header td { height: 14mm; }
        .brand { padding: 1mm; }
        .brand img { display: block; width: 60mm; max-height: 13mm; height: auto; }
        .brand-name { font-family: Arial, sans-serif; font-size: 16pt; font-weight: bold; }
        .brand-subtitle { font-family: Arial, sans-serif; font-size: 9pt; }
        .title { text-align: center; font-size: 19pt; }
        .content { padding: 0 0 6mm; }
        .intro { margin-top: 10mm; padding: 0 1mm; }
        .identity { margin-top: 5mm; }
        .identity td { padding: 0 1mm; min-height: 9mm; }
        .line { text-transform: capitalize; display: block; min-height: 8mm; border-bottom: 1.5pt solid #000; padding: 0 1mm 1mm; overflow-wrap: anywhere; }
        .instruction { margin: 6mm 1mm 5mm; }
        .schedule { width: 64%; }
        .schedule td { padding: 0 1mm; }
        .schedule .label { width: 17%; }
        .schedule .colon { width: 3%; text-align: center; }
        .date-label { text-align: center; }
        .time-range { width: 51%; }
        .time-range .separator { text-align: center; width: 16%; }
        .task-row { margin-top: 6mm; }
.task-label { padding: 0 1mm 2mm; }
.task-content { 
    min-height: 16mm; /* Gives more room for multi-line text */
    white-space: pre-wrap; 
    text-align: justify; 
}
        .signature-section {  padding: 6mm 0; break-inside: avoid; page-break-inside: avoid; }
        .place { margin: 0 1mm; }
        .signatures td { vertical-align: top; text-align: center; }
        .signature-heading { height: 15mm; }
        .signature-space { height: 21mm; }
        .signature-name { text-transform: capitalize; border-bottom: 1.5pt solid #000; min-height: 8mm; padding: 0 1mm 1mm; font-size: 13pt; overflow-wrap: anywhere; }
        
    </style>
</head>
<body>

@php
    $assigner = $overtimeApprovals->firstWhere('approver_stage', 'assigner');
    $officer = $overtimeApprovals->firstWhere('approver_stage', 'officer');
    $acknowledged = $overtimeApprovals->firstWhere('approver_stage', 'acknowledged');
    $approved = $overtimeApprovals->firstWhere('approver_stage', 'approved');

    // dd($overtimeRequest);
@endphp

<main class="sheet">
    <table class="header">
        <colgroup><col style="width:25%"><col style="width:50%"><col style="width:25%"></colgroup>
        <tr>
            <td class="brand">
                @if ($logo)
                    <img src="{{ $logo }}" alt="PT. BPR SATYA Mitra Andalan">
                @else
                    <div class="brand-name">PT. BPR SATYA</div>
                    <div class="brand-subtitle">Mitra Andalan</div>
                @endif
            </td>
            <td class="title">SURAT PERINTAH LEMBUR</td>
            <td></td>
        </tr>
    </table>

    <section class="content">
        <p class="intro">Dengan Hormat,<br>Bersama ini diharap dan ditugaskan kepada :</p>

        <table class="identity">
            <colgroup><col style="width:11%"><col style="width:1.5%"><col style="width:40.5%"><col style="width:10.5%"><col style="width:36.5%"></colgroup>
            <tr>
                <td>Nama</td>
                <td>:</td>
                <td><span class="line">{{ $officer->approverId->name }}</span></td>
                <td style="text-align:center">Jabatan</td>
                <td><span class="line">{{ $officer->approverId->position_name }}</span></td>
            </tr>
        </table>

        <p class="instruction">Untuk melaksanakan kerja lembur pada :</p>

        <table class="schedule">
            <colgroup><col class="label"><col class="colon"><col style="width:23%"><col style="width:15%"><col style="width:42%"></colgroup>
            <tr>
                <td>Hari</td>
                <td>:</td>
                <td><span class="line">{{ $day }}</span></td>
                <td class="date-label">Tanggal</td>
                <td><span class="line">{{ $date }}</span></td>
            </tr>
            <tr>
                <td>Pukul</td>
                <td>:</td>
                <td colspan="3">
                    <table class="time-range">
                        <colgroup><col style="width:42%"><col class="separator"><col style="width:42%"></colgroup>
                        <tr>
                            <td><span class="line">{{ $start ? $start->format('H:i') : '' }}</span></td>
                            <td class="separator">s/d</td>
                            <td><span class="line">{{ $end ? $end->format('H:i') : '' }}</span></td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>

        <!-- Replace the old table with this stacked layout -->
        <div class="task-row">
            <div class="task-label">Adapun tugas pekerjaan yang harus dilaksanakan adalah :</div>
            <div class="task-content"><u>{{ $form['tasks'] }}</u></div>
        </div>
    </section>

    <section class="signature-section">
        <p class="place">Batam, {{ $issuedDate ? \Carbon\Carbon::parse($overtimeRequest->date)->locale('id')->translatedFormat('j F Y') : '' }}</p>
        <table class="signatures">
            <colgroup>
                <col style="width:23.3%"><col style="width:4%">
                <col style="width:21.5%"><col style="width:4%">
                <col style="width:21.5%"><col style="width:4%">
                <col style="width:21.7%">
            </colgroup>
            <tr>
                <td class="signature-heading">Dibuat oleh,<br>Pemberi Tugas</td>
                <td></td>
                <td class="signature-heading"><br>Petugas</td>
                <td></td>
                <td class="signature-heading"><br>Mengetahui</td>
                <td></td>
                <td class="signature-heading"><br>Menyetujui</td>
            </tr>
            <tr>
                <td class="signature-space">
                    @if ( $qrCodeAssigner && $assigner->status == 'approved')
                        <img
                            src="{{ $qrCodeAcknowledged }}"
                            alt="QR Code"
                            style="width: 20mm; height: 20mm;"
                        >
                    @endif
                </td>
                <td></td>
                <td class="signature-space">
                    @if ( $qrCodeOfficer && $officer->status == 'approved')
                            <img
                                src="{{ $qrCodeOfficer }}"
                                alt="QR Code"
                                style="width: 20mm; height: 20mm;"
                            >
                        @endif
                </td>
                <td></td>
                <td class="signature-space">
                    @if ( $qrCodeAcknowledged && $acknowledged->status == 'approved')
                            <img
                                src="{{ $qrCodeAcknowledged }}"
                                alt="QR Code"
                                style="width: 20mm; height: 20mm;"
                            >
                        @endif
                </td>
                <td></td>
                <td class="signature-space">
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
                <td>
                    <div class="signature-name">
                        {{ $assigner->approverId->name }}
                    </div>
                </td>
                <td></td>
                <td>
                    <div class="signature-name">
                        {{ $officer->approverId->name }}
                    </div>
                </td>
                <td></td>
                <td>
                    <div class="signature-name">
                        {{ $acknowledged->approverId->name }}
                    </div>
                </td>
                <td></td>
                <td>
                    <div class="signature-name">
                        {{ $approved->approverId->name }}
                    </div>
                </td>
            </tr>
        </table>
    </section>
</main>
</body>
</html>

<?php

$parseDate = static function ($value) {
        if (!$value) return null;
        try {
            return \Carbon\Carbon::parse($value);
        } catch (\Throwable $exception) {
            return null;
        }
    };
// Example PHP variables to populate the form dynamically
$kepada = "HR Manager";
$nama = $leaveRequest->userLeaveRequest->name;
$jenis_kelamin = $leaveRequest->userLeaveRequest->gender == "pria" ? 'L' : 'P'; // L/P
$jabatan = $leaveRequest->userLeaveRequest->position_name;
$hirarki = $leaveRequest->userLeaveRequest->hierarchy;
$lama_cuti = strlen($leaveRequest->total_days) == 1 ? "0".$leaveRequest->total_days : $leaveRequest->total_days;
$tgl_cuti_mulai = $leaveRequest->start_date
        ? \Carbon\Carbon::parse($leaveRequest->start_date)->format('dmY')
        : ''; 
$tgl_cuti_sampai = $leaveRequest->return_to_work_date
        ? \Carbon\Carbon::parse($leaveRequest->return_to_work_date )->format('dmY')
        : ''; 
$tgl_efektif = $leaveRequest->return_to_work_date
        ? \Carbon\Carbon::parse($leaveRequest->return_to_worK_date)->format('dmY')
        : ''; 
$keperluan = $leaveRequest->leave_details;
$alamat = $leaveRequest->userLeaveRequest->address;
$leaveType = $leaveRequest->leaveType->name;
$telp = $leaveRequest->userLeaveRequest->num_tlp ?? '-';
$pengganti_nama = $leaveRequest->substitute->name ?? "-";
$pengganti_tugas = $leaveRequest->handover_notes ?? "-";
$tgl_pengajuan = $leaveRequest->submitted_at ? \Carbon\Carbon::parse($leaveRequest->submitted_at)->locale('id')->translatedFormat('j F Y') : '';
$logoPath = public_path('img/Logo.png');
$logo = is_file($logoPath)
        ? 'data:image/png;base64,' . base64_encode(file_get_contents($logoPath))
        : null;
// dd($lama_cuti)
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Form Pengajuan Cuti</title>
    <style>
        @page {size: A4 landscape; margin: 8mm;}
        body {
            font-family: Arial, sans-serif;
            font-size: 11px;
            color: #000;
        }
        .container {
            width: 100%;
        }
        table {
            width: 100%;
            border-collapse: collapse;
        }
        .header-table td {
            border-bottom: 2px solid #000;
        }
        .header-title {
            font-size: 16px;
            font-weight: bold;
            text-align: center;
        }
        .form-table {
            margin-top: 10px;
            margin-bottom: 10px;
        }
        .form-table td {
            padding: 4px;
            vertical-align: middle;
        }
        .label-col {
            width: 25%;
        }
        .colon {
            width: 2%;
            text-align: center;
        }
        .underline {
            border-bottom: 1px solid #000;
        }
        .box-input {
            display: inline-block;
            border: 1px solid #000;
            width: 20px;
            height: 15px;
            text-align: center;
            vertical-align: middle;
        }
        .section-border {
            border: 1px solid #000;
        }
        .checkbox-table td {
            padding: 5px;
            vertical-align: middle;
        }
        .square {
            display: inline-block;
            width: 12px;
            height: 12px;
            border: 2px solid #000;
            margin-right: 5px;
            vertical-align: middle;
        }
        .sig-table {
            text-align: left;
            border-top: 2px solid #000;
        }
        .sig-table th, .sig-table td {
            border: 1px solid #000;
            padding: 5px;
            vertical-align: top;
        }
        .sig-box {
            height: 60px;
            align-items:center;
            text-align:center;
        }
        .hr-table {
            border-top: 2px solid #000;
        }
        .hr-table td {
            border: 1px solid #000;
            padding: 5px;
            vertical-align: top;
        }
        .digits td { padding: 0; height: 7mm; border: 1.3pt solid #000; text-align: center; }
        td.inline-label{border: 0pt; text-align: center; }
    </style>
</head>
<body>

<div class="container">
    <!-- Header -->
    <table class="header-table">
        <tr>
            <td style="">
                @if ($logo)
                    <img src="{{ $logo }}" alt="PT. BPR SATYA Mitra Andalan" style="width:150px; height:auto;">
                @else
                    <div class="brand-name">PT. BPR SATYA</div>
                    <div class="brand-subtitle">Mitra Andalan</div>
                @endif
            </td>
            <td style="width: 100%;" class="header-title">
                FORM PENGAJUAN CUTI
            </td>
        </tr>
    </table>

    <!-- Applicant Information -->
    <table class="form-table">
        <tr>
            <td class="label-col">Kepada</td>
            <td class="colon">:</td>
            <td colspan="3" class="underline" style="text-transform:capitalize">
                {{-- <?= $kepada ?> --}}
                Direksi
            </td>
        </tr>
        <tr>
            <td>Nama</td>
            <td class="colon">:</td>
            <td style="width: 45%; text-transform:capitalize;" class="underline"><?= $nama ?></td>
            <td style="width: 10%; text-align: right;">
                @if ($jenis_kelamin == 'P')
                    L / <s>P</s>
                @elseif ($jenis_kelamin == 'L')
                    <s>L</s> / P
                @else
                    L / P
                @endif
                &nbsp; Jabatan</td>
            <td style="width: 25%; text-transform:capitalize;" class="underline"><?= $hirarki ?></td>
        </tr>
        <tr>
            <td>Lama Cuti</td>
            <td class="colon">:</td>
            <td colspan="3">
                <table class="">
                    <colgroup><col style="width:16.2%"><col style="width:8%"><col style="width:75.8%"></colgroup>
                    <tr>
                        <td>
                            <table class="digits">
                                <tr>
                                    @for ($i = 0; $i < 2; $i++)
                                        <td>
                                            {{ $lama_cuti[$i] ?? '' }}
                                        </td>
                                    @endfor
                                </tr>
                            </table>
                        </td>
                        <td class="inline-label">Hari</td>
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td>Tanggal Cuti</td>
            <td class="colon">:</td>
            <td colspan="3">
                <table class="">
                    <colgroup><col style="width:46%"><col style="width:8%"><col style="width:46%"></colgroup>
                    <tr>
                        <td>
                            <table class="digits">
                                <tr>
                                    @for ($i = 0; $i < 6; $i++)
                                        <td>
                                            {{ $tgl_cuti_mulai[$i] ?? '' }}
                                        </td>
                                    @endfor
                                </tr>
                            </table>
                        </td>
                        <td class="inline-label">S/D</td>
                        <td>
                            <table class="digits">
                                <tr>
                                    @for ($i = 0; $i < 6; $i++)
                                        <td>
                                            {{ $tgl_cuti_sampai[$i] ?? '' }}
                                        </td>
                                    @endfor
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td>Tanggal Efektif Bekerja</td>
            <td class="colon">:</td>
            <td colspan="3" class="underline">
                <table class="">
                    <colgroup><col style="width:46%"><col style="width:8%"><col style="width:46%"></colgroup>
                    <tr>
                        <td>
                            <table class="digits">
                                <tr>
                                    @for ($i = 0; $i < 6; $i++)
                                        <td>
                                            {{ $tgl_efektif[$i] ?? '' }}
                                        </td>
                                    @endfor
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td>Keperluan Cuti</td>
            <td class="colon">:</td>
            <td colspan="3" class="underline"><?= $keperluan ?></td>
        </tr>
        <tr>
            <td>Alamat yang bisa dihubungi</td>
            <td class="colon">:</td>
            <td class="underline"><?= $alamat ?></td>
            <td style="text-align: right;">TELP</td>
            <td class="underline"><?= $telp ?></td>
        </tr>
        <tr>
            <td colspan="5" style="padding-top: 10px;">Selama Cuti, Pengganti adalah :</td>
        </tr>
        <tr>
            <td>Nama / Jabatan</td>
            <td class="colon">:</td>
            <td class="underline" style="text-transform: capitalize;"><?= $pengganti_nama ?></td>
            <td style="text-align: right;">TUGAS</td>
            <td class="underline"><?= $pengganti_tugas ?></td>
        </tr>
    </table>

    <!-- Leave Type Selection -->
    <table class="checkbox-table section-border">
        <tr>
            <td colspan="2" style="text-align: center; border-bottom: 1px solid #000;">
                Beri Tanda <strong>&radic;</strong> pada Rincian cuti berikut
            </td>
        </tr>
        <tr>
            <td style="width: 50%;">
                <div style="margin-bottom: 4px;">
                    <input type="checkbox" {{ $leaveType == 'tahunan' ? 'checked' : '' }} style="background-color: #000; accent-color: #000; width: 4mm; height: 4mm; border-radius: 0;"> Cuti Tahunan
                </div>
                <div style="margin-bottom: 4px;">
                    <input type="checkbox" {{ $leaveType == 'ibadah' ? 'checked' : '' }} style="background-color: #000; accent-color: #000; width: 4mm; height: 4mm; border-radius: 0;"> Cuti Menunaikan Ibadah Haji
                </div>
                <div style="margin-bottom: 4px;">
                    <input type="checkbox" {{ $leaveType == 'melahirkan' ? 'checked' : '' }} style="background-color: #000; accent-color: #000; width: 4mm; height: 4mm; border-radius: 0;"> Cuti Melahirkan
                </div>
                <div>
                    <input type="checkbox" {{ $leaveType == 'keguguran' ? 'checked' : '' }} style="background-color: #000; accent-color: #000; width: 4mm; height: 4mm; border-radius: 0;"> Cuti Keguguran
                </div>
            </td>
            <td style="width: 50%;">
                <div style="margin-bottom: 4px;">
                    <input type="checkbox" {{ $leaveType == 'pernikahan karyawan' ? 'checked' : '' }} style="background-color: #000; accent-color: #000; width: 4mm; height: 4mm; border-radius: 0;"> Cuti Pernikahan Karyawan
                </div>
                <div style="margin-bottom: 4px;">
                    <input type="checkbox" {{ $leaveType == 'pernikahan keluarga' ? 'checked' : '' }} style="background-color: #000; accent-color: #000; width: 4mm; height: 4mm; border-radius: 0;"> Cuti Pernikahan Keluarga
                </div>
                <div style="margin-bottom: 4px;">
                    <input type="checkbox" {{ $leaveType == 'meninggal anggota keluarga' ? 'checked' : '' }} style="background-color: #000; accent-color: #000; width: 4mm; height: 4mm; border-radius: 0;"> Cuti Meninggalnya Anggota Keluarga
                </div>
                <div>
                    <input type="checkbox" {{ $leaveType == 'lainnya' ? 'checked' : '' }} style="background-color: #000; accent-color: #000; width: 4mm; height: 4mm; border-radius: 0;"> Lainnya <span style="display:inline-block; border-bottom:1px solid #000; width:150px;"></span>
                </div>
            </td>
        </tr>
    </table>

    <!-- Signatures -->
    <div style="margin-top: 5px;">Batam, <?= $tgl_pengajuan ?></div>
    <table class="sig-table" cellspacing="0">
        <tr>
            <th style="width: 25%; text-align: center; font-weight: normal;">Pemohon</th>
            <th style="width: 25%; text-align: center; font-weight: normal;">Direkomendasi</th>
            <th style="width: 25%; text-align: center; font-weight: normal;">Diketahui</th>
            <th style="width: 25%; text-align: center; font-weight: normal;">Disetujui</th>
        </tr>
        <tr>
            <td class="sig-box">
                                <img
                                    src="{{ $qrCodeRequester }}"
                                    alt="QR Code"
                                    style="width: 20mm; height: 20mm;"
                                >
            </td>
            <td class="sig-box">
                @if ($leaveApprovals[0]->status === 'approved')
                    <img
                        src="{{ $qrCodeRecommend ?? '' }}"
                        alt="QR Code"
                        style="width: 20mm; height: 20mm;"
                    >
                @endif
            </td>
            <td class="sig-box">
                @if ($leaveApprovals[1]->status === 'approved')
                    <img
                        src="{{ $qrCodeAcknowledged ?? '' }}"
                        alt="QR Code"
                        style="width: 20mm; height: 20mm;"
                    >
                @endif
            </td>
            <td class="sig-box">
                @if ($leaveApprovals[2]->status === 'approved')
                    <img
                        src="{{ $qrCodeApproved ?? '' }}"
                        alt="QR Code"
                        style="width: 20mm; height: 20mm;"
                    >
                @endif
            </td>
        </tr>
        <tr>
            <td style="text-transform: capitalize;">Nama : <?= $nama ?><br>Jabatan : <?= $hirarki ?></td>
            <td style="text-transform: capitalize;">Nama : {{ $leaveApprovals[0]->approver->name }}<br>Jabatan : {{ $leaveApprovals[0]->approver->position_name }}</td>
            <td style="text-transform: capitalize;">Nama : {{ $leaveApprovals[1]->approver->name }}<br>Jabatan : {{ $leaveApprovals[1]->approver->position_name }}</td>
            <td style="text-transform: capitalize;">Nama : {{ $leaveApprovals[2]->approver->name }}<br>Jabatan : {{ $leaveApprovals[2]->approver->position_name }}</td>
        </tr>
    </table>

    <!-- HR Department Section -->
    <table class="hr-table" cellspacing="0">
        <tr>
            {{-- <td colspan="2" style="border-bottom: 0; padding-bottom: 0;">Diisi Oleh Human Resource Dept :</td>
            <td rowspan="4" style="width: 35%;">Keterangan :</td>
            <td rowspan="3" style="width: 25%; text-align: center; vertical-align: top;">HRD</td> --}}
        </tr>
        <tr>
            <td style="width: 25%; border-top: 0; border-right: 0;">Sisa Cuti Tahunan</td>
            <td style="width: 15%; border-top: 0; border-left: 0;">: <span class="box-input" style="width: 30px;"></span><span class="box-input" style="width: 30px; border-left:0pt;"></span> Hari</td>
        </tr>
        <tr>
            <td style="border-right: 0;">Lama Cuti</td>
            <td style="border-left: 0;">: 
                <span class="box-input" style="width: 30px;"></span><span class="box-input" style="width: 30px; border-left:0pt;"></span> Hari
            </td>
        </tr>
        <tr>
            <td style="border-right: 0;">Total Sisa Cuti Tahunan</td>
            <td style="border-left: 0;">: <span class="box-input" style="width: 30px;"></span><span class="box-input" style="width: 30px; border-left:0pt;"></span> Hari</td>
            {{-- <td>Nama :<br><br>Tanggal :</td> --}}
        </tr>
    </table>
</div>

</body>
</html>
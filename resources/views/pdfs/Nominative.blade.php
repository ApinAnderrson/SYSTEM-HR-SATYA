<?php
    $logoPath = public_path('img/Logo.png');
    $logo = is_file($logoPath)
            ? 'data:image/png;base64,' . base64_encode(file_get_contents($logoPath))
            : null;
?>

<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Daftar Nominatif Pegawai</title>
    <style>
        * {
            box-sizing: border-box;
            font-family: Arial, Helvetica, sans-serif;
            font-size: 11px;
            color: #111;
        }

        body {
            margin: 0;
            padding: 15px;
            background: #fff;
        }

        /* Header Layout */
        .header {
            display: flex;
            align-items: flex-start;
            margin-bottom: 10px;
            position: relative;
        }

        .logo-box {
            display: flex;
            position: absolute;
            align-items: center;
            gap: 8px;
        }

        .logo-icon {
            width: 35px;
            height: 35px;
        }

        .brand-name {
            font-size: 18px;
            font-weight: 800;
            color: #D32F2F;
            line-height: 1;
            letter-spacing: 0.5px;
        }

        .brand-subtitle {
            font-size: 11px;
            color: #F57C00;
            font-weight: bold;
            margin-top: 2px;
        }

        .doc-title {
            text-align: center;
            font-weight: bold;
            font-size: 14px;
            text-decoration: underline;
            margin-top: 30px;
            margin-bottom: 15px;
            width: 100%;
        }

        /* Two Column Grid Layout */
        .content-grid {
            display: table;
            width: 100%;
            table-layout: fixed;
        }

        .column {
            display: table-cell;
            width: 50%;
            vertical-align: top;
        }

        .column:first-child {
            padding-right: 12px;
        }

        .column:last-child {
            padding-left: 12px;
        }

        /* Field Row Styling */
        .field-row {
            display: flex;
            align-items: flex-end;
            margin-bottom: 4px;
            height: 18px;
        }

        .field-label {
            width: 135px;
            white-space: nowrap;
            overflow: hidden;
            font-weight: normal;
        }

        .field-colon {
            width: 12px;
            text-align: center;
        }

        .field-value {
            flex: 1;
            border-bottom: 1px dotted #555;
            padding-left: 4px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            min-height: 14px;
        }

        /* Specimen Table & Footer */
        .bottom-section {
            display: table;
            width: 100%;
            margin-top: 15px;
            table-layout: fixed;
        }

        .specimen-cell {
            display: table-cell;
            width: 48%;
            vertical-align: top;
        }

        .signature-cell {
            display: table-cell;
            width: 52%;
            vertical-align: top;
            padding-left: 30px;
        }

        .specimen-table {
            width: 100%;
            border-collapse: collapse;
            border: 1px solid #000;
        }

        .specimen-table th {
            border: 1px solid #000;
            text-align: center;
            padding: 4px;
            font-size: 10px;
            font-weight: bold;
            background-color: #fff;
        }

        .specimen-table td {
            border: 1px solid #000;
            height: 85px;
            width: 50%;
        }

        /* Notes Box */
        .notes-container {
            margin-top: 15px;
            font-size: 10px;
            line-height: 1.4;
        }

        .notes-container .nb {
            font-weight: bold;
        }

        /* Right Side Signature */
        .city-date {
            text-align: left;
            margin-bottom: 75px;
        }

        .signature-lines {
            border-bottom: 1px solid #000;
            margin-top: 5px;
        }

        .sig-detail {
            margin-top: 4px;
        }

        .capitalize {
            text-transform: capitalize;
        }

        .uppercase {
            text-transform: uppercase
        }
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

    <!-- Document Title -->
    <div class="doc-title">DAFTAR NOMINATIF PEGAWAI</div>

    <!-- Data Form Grid -->
    <div class="content-grid">
        <!-- Left Column -->
        <div class="column">
            <div class="field-row">
                <div class="field-label">NIP</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->nip ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Nama Pegawai</div>
                <div class="field-colon">:</div>
                <div class="field-value capitalize">{{ $nominative->full_name ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Tempat Lahir</div>
                <div class="field-colon">:</div>
                <div class="field-value capitalize">{{ $nominative->place_of_birth ?? "-" }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Tanggal Lahir</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->date_of_birth ? \Carbon\Carbon::parse($nominative->date_of_birth)->locale('id')->translatedFormat(('d F Y')) : '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Agama</div>
                <div class="field-colon">:</div>
                <div class="field-value capitalize">{{ $nominative->religion ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Pendidikan Terakhir</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->highest_education ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Pendidikan Berjalan</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->current_education ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Nama Universitas</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->university_name ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Jurusan</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->major ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Jabatan</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->position ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Nomor Extention</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->extension_number ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Departemen</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->department ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Tanggal Masuk</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->date_joined ? \Carbon\Carbon::parse($nominative->date_joined)->locale('id')->translatedFormat(('d F Y')) : '--'}}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Alamat Domisili</div>
                <div class="field-colon">:</div>
                <div class="field-value capitalize">{{ $nominative->domicile_address ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Kelurahan Domisili</div>
                <div class="field-colon">:</div>
                <div class="field-value capitalize">{{ $nominative->subdistrict ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Kecamatan Domisili</div>
                <div class="field-colon">:</div>
                <div class="field-value capitalize">{{ $nominative->district ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Telepon Rumah</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->home_phone ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Nomor Handphone</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->phone_number ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Golongan Darah</div>
                <div class="field-colon">:</div>
                <div class="field-value uppercase">{{ $nominative->blood_type ?? '--' }}</div>
            </div>
        </div>

        <!-- Right Column -->
        <div class="column">
            <div class="field-row">
                <div class="field-label">Nomor Whatsapp*</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->whatsapp_number ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Email Address</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->email ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Nomor KK</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->family_card_number ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Nomor KTP</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->national_id_number ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Berlaku Sampai dengan</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->id_card_expiry_date ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Jenis Kelamin</div>
                <div class="field-colon">:</div>
                <div class="field-value capitalize">{{ $nominative->gender ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">No. NPWP</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->tax_id_number ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Nama Ibu Kandung</div>
                <div class="field-colon">:</div>
                <div class="field-value capitalize">{{ $nominative->mother_name ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Nama Bapak Kandung</div>
                <div class="field-colon">:</div>
                <div class="field-value capitalize">{{ $nominative->father_name ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Status Perkawinan</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->marital_status ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Nama Istri / Suami</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->spouse_name ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Tgl Lahir Istri/Suami</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->spouse_date_of_birth ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Jumlah Anak</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->number_of_children === 0 ? '--' : $nominative->number_of_children }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Nama Anak Ke-1</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->child_1_name ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Tgl Lahir Anak Ke-1</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->child_1_date_of_birth ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Nama Anak Ke-2</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->child_2_name ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Tgl Lahir Anak Ke-2</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->child_2_date_of_birth ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Nama Anak Ke-3</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->child_3_name ?? '--' }}</div>
            </div>
            <div class="field-row">
                <div class="field-label">Tgl Lahir Anak Ke-3</div>
                <div class="field-colon">:</div>
                <div class="field-value">{{ $nominative->child_3_date_of_birth ?? '--' }}</div>
            </div>
        </div>
    </div>

    <!-- Footer: Specimen & Signatures -->
    <div class="bottom-section">
        <!-- Specimen Box Left -->
        <div class="specimen-cell">
            <table class="specimen-table">
                <thead>
                    <tr>
                        <th colspan="2">SPECIMENT KARYAWAN</th>
                    </tr>
                    <tr>
                        <th>TANDA TANGAN</th>
                        <th>PARAF</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td></td>
                        <td></td>
                    </tr>
                </tbody>
            </table>
        </div>

        <!-- Signature Right -->
        <div class="signature-cell">
            <div class="city-date">Batam, {{ now()->translatedFormat('d F Y') }}</div>
            <div class="signature-lines"></div>
            <div class="sig-detail">
                <div>Nama : {{ $nominative->full_name ?? '' }}</div>
                <div>Jabatan : {{ $nominative->position ?? '' }}</div>
            </div>
        </div>
    </div>

    <!-- Notes Bottom Left -->
    <div class="notes-container">
        <div><span class="nb">NB:</span> - Harap diisi dengan lengkap dan jelas.</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Semua kolom wajib diisi dan data kosong dikasih tanda : --</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Lampirkan fotocopy KK, KTP & NPWP Terbaru</div>
    </div>

</body>
</html>
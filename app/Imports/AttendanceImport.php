<?php

namespace App\Imports;

use App\Models\Attendance;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\BeforeSheet;
use PhpOffice\PhpSpreadsheet\Shared\Date as ExcelDate;

/**
 * Reads attendance reports where each sheet is one employee:
 *
 *   Row 1:  LAPORAN KEHADIRAN KARYAWAN
 *   Row 2:  Nama | : Budi Santoso
 *   Row 3:  NIK  | : 1001
 *   ...
 *   Row 7:  Hari | Tanggal | Jam Kerja | Kegiatan | Jam Masuk | ...   (headers)
 *   Row 8+: one row per day
 *
 * It also works with a simple table that has a Nama/NIK column on every row.
 * Sheets without a "Tanggal" header (like "Keterangan") are ignored.
 */
class AttendanceImport implements ToCollection, WithEvents
{
    public int $saved = 0;

    /** @var array<int, array{sheet: string, row: int|null, reason: string}> */
    public array $skipped = [];

    /** @var array<string, int> lowercase NIK, name or email => user id */
    private array $users = [];

    private string $sheet = '';

    private const STATUSES = ['hadir', 'terlambat', 'libur', 'alpha'];

        /** Labels of the employee info lines above a table */
    private const INFO_LABELS = ['nama', 'name', 'nik', 'nip', 'departemen', 'periode', 'kantor', 'jabatan'];

    public function __construct()
    {
        // Match employees by NIK (if the users table has that column), name or email
        $columns = ['name', 'email'];
        if (Schema::hasColumn('users', 'nik')) {
            $columns[] = 'nik';
        }

        foreach (User::all(array_merge(['id'], $columns)) as $user) {
            foreach ($columns as $column) {
                if (filled($user->{$column})) {
                    $this->users[$this->key($user->{$column})] = $user->id;
                }
            }
        }
    }

    public function registerEvents(): array
    {
        return [
            // Remember the sheet name, so skipped rows can say which sheet they are in
            BeforeSheet::class => function (BeforeSheet $event) {
                $this->sheet = $event->getSheet()->getDelegate()->getTitle();
            },
        ];
    }

    public function collection(Collection $rows): void
    {
        $info = [];          // employee info above a table, e.g. ['nama' => 'Budi Santoso', 'nik' => '1001']
        $headers = null;     // column names from the header row, e.g. [0 => 'hari', 1 => 'tanggal', ...]
        $blockUserId = null; // employee for the current table (when rows have no Nama/NIK column)
        $skipBlock = false;  // true when that employee was not found

        foreach ($rows as $index => $cells) {
            $rowNumber = $index + 1;
            $cells = $cells->map(fn ($v) => is_string($v) ? trim($v) : $v)->values();
            $slugs = $cells->map(fn ($v) => $this->slug($v));
            $label = $slugs[0] ?? '';

            // A "Nama : ..." line after a table starts the next employee in the same sheet
            if ($headers !== null && in_array($label, self::INFO_LABELS, true) && $this->infoValue($cells) !== null) {
                $headers = null;
                $info = [];
                $blockUserId = null;
                $skipBlock = false;
            }

            // --- Before the header row: read "Label | : value" lines ---
            if ($headers === null) {
                if ($slugs->contains('tanggal') || $slugs->contains('date')) {
                    $headers = $slugs->all();

                    // If the table has no Nama/NIK column, the employee comes from the info above it
                    if (! array_intersect(['nama', 'name', 'nik', 'email'], $headers)) {
                        $blockUserId = $this->findUser([$info['nik'] ?? null, $info['nama'] ?? null, $info['name'] ?? null]);
                        if (! $blockUserId) {
                            $who = trim(($info['nama'] ?? '').' (NIK '.($info['nik'] ?? '-').')');
                            $this->skip($rowNumber, "Employee {$who} not found in users table, all rows for this employee skipped");
                            $skipBlock = true;
                        }
                    }

                    continue;
                }

                $value = $this->infoValue($cells);
                if ($label !== '' && $value !== null) {
                    $info[$label] = $value;
                }

                continue;
            }

            // --- Data rows ---
            if ($skipBlock || $cells->filter(fn ($v) => filled($v))->isEmpty()) {
                continue;
            }

            $row = collect();
            foreach ($headers as $i => $header) {
                if ($header !== '') {
                    $row[$header] = $cells[$i] ?? null;
                }
            }

            $this->saveRow($row, $rowNumber, $blockUserId);
        }

        // No header row found: not an attendance sheet (e.g. "Keterangan"), ignore it
    }

    /** The value of a "Nama | : Budi Santoso" line, or null */
    private function infoValue(Collection $cells): ?string
    {
        $value = $cells->slice(1)->first(fn ($v) => filled($v) && trim((string) $v) !== ':');

        return $value !== null ? ltrim((string) $value, ": \t") : null;
    }

    private function saveRow(Collection $row, int $rowNumber, ?int $sheetUserId): void
    {
        // 1. Employee
        $userId = $sheetUserId;
        if (! $userId) {
            $who = $this->get($row, ['nik', 'nama', 'name', 'email']);
            $userId = $this->findUser([
                $this->get($row, ['nik']),
                $this->get($row, ['nama', 'name']),
                $this->get($row, ['email']),
            ]);
            if (! $userId) {
                $this->skip($rowNumber, $who ? "Employee \"{$who}\" not found" : 'Name/NIK is empty');

                return;
            }
        }

        // 2. Date
        $date = $this->parseDate($this->get($row, ['tanggal', 'date']));
        if (! $date) {
            $this->skip($rowNumber, 'Invalid or empty date');

            return;
        }

        // 3. Schedule: one "Jam Kerja" column like "08:00-17:00", or two separate columns
        $scheduleStart = $this->parseTime($this->get($row, ['jam_kerja_mulai', 'schedule_start']));
        $scheduleEnd = $this->parseTime($this->get($row, ['jam_kerja_selesai', 'schedule_end']));
        $jamKerja = $this->get($row, ['jam_kerja']);
        if (is_string($jamKerja) && str_contains($jamKerja, '-')) {
            [$start, $end] = array_map('trim', explode('-', $jamKerja, 2));
            $scheduleStart = $this->parseTime($start);
            $scheduleEnd = $this->parseTime($end);
        }

        $checkIn = $this->parseTime($this->get($row, ['jam_masuk', 'check_in']));
        $checkOut = $this->parseTime($this->get($row, ['jam_keluar', 'check_out']));
        $late = $this->parseMinutes($this->get($row, ['terlambat', 'late_minutes']));
        $activity = $this->get($row, ['kegiatan', 'activity']);
        $note = $this->get($row, ['catatan', 'note']);

        Attendance::Create(
            [   
                'user_id' => $userId, 
                'date' => $date,
                'activity' => $activity !== null ? mb_substr((string) $activity, 0, 50) : null,
                'schedule_start' => $scheduleStart,
                'schedule_end' => $scheduleEnd,
                'check_in' => $checkIn,
                'check_out' => $checkOut,
                'late_minutes' => $late,
                'early_leave_minutes' => $this->parseMinutes($this->get($row, ['cepat_pulang', 'early_leave_minutes'])),
                'effective_minutes' => $this->parseMinutes($this->get($row, ['jam_efektif', 'effective_minutes'])),
                'overtime_minutes' => $this->parseMinutes($this->get($row, ['lembur', 'overtime_minutes'])),
                'status' => $this->status($this->get($row, ['status']), $checkIn, $late, $scheduleStart, $scheduleEnd),
                'note' => $note !== null ? mb_substr((string) $note, 0, 255) : null,
            ]
        );

        $this->saved++;
    }

    /** Returns the user id for the first value that matches a NIK, name or email */
    private function findUser(array $candidates): ?int
    {
        foreach ($candidates as $value) {
            if (filled($value) && isset($this->users[$this->key($value)])) {
                return $this->users[$this->key($value)];
            }
        }

        return null;
    }

    /** First non-empty value among the given column names */
    private function get(Collection $row, array $keys): mixed
    {
        foreach ($keys as $key) {
            $value = $row->get($key);
            if (filled($value) && trim((string) $value) !== '-') {
                return is_string($value) ? trim($value) : $value;
            }
        }

        return null;
    }

    private function skip(?int $row, string $reason): void
    {
        $this->skipped[] = ['sheet' => $this->sheet, 'row' => $row, 'reason' => $reason];
    }

    private function key(mixed $value): string
    {
        return mb_strtolower(trim((string) $value));
    }

    /** "Jam Masuk" => "jam_masuk" */
    private function slug(mixed $value): string
    {
        return is_string($value) ? Str::slug($value, '_') : '';
    }

    /** "01-10-2026", "01/10/2026", "2026-10-01" or an Excel date number => "2026-10-01" */
    private function parseDate(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        if (is_numeric($value)) {
            return Carbon::instance(ExcelDate::excelToDateTimeObject($value))->format('Y-m-d');
        }

        foreach (['d-m-Y', 'd/m/Y', 'Y-m-d', 'd/m/y', 'd.m.Y'] as $format) {
            try {
                $date = Carbon::createFromFormat('!'.$format, $value);
                if ($date && $date->format($format) === $value) {
                    return $date->format('Y-m-d');
                }
            } catch (\Throwable) {
                // try the next format
            }
        }

        return null;
    }

    /** "08:30", "8.30", "08:30:15" or an Excel time number => "08:30:00" */
    private function parseTime(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        if (is_numeric($value)) {
            $seconds = (int) round(fmod((float) $value, 1) * 86400) % 86400;

            return gmdate('H:i:s', $seconds);
        }

        if (preg_match('/(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?/', (string) $value, $m)) {
            return sprintf('%02d:%02d:%02d', $m[1], $m[2], $m[3] ?? 0);
        }

        return null;
    }

    /** "00:15" => 15, "1:30" => 90, 15 => 15, Excel time 0.0104 => 15 */
    private function parseMinutes(mixed $value): int
    {
        if ($value === null) {
            return 0;
        }

        if (is_numeric($value)) {
            $number = (float) $value;

            // Below 1 means Excel stored it as a time (fraction of a day)
            return $number < 1 ? (int) round($number * 1440) : (int) round($number);
        }

        if (preg_match('/(\d+):(\d{2})/', (string) $value, $m)) {
            return (int) $m[1] * 60 + (int) $m[2];
        }

        if (preg_match('/\d+/', (string) $value, $m)) {
            return (int) $m[0];
        }

        return 0;
    }

    /**
     * Uses the Status column if there is a valid one. Otherwise:
     * - no check-in on a 00:00-23:59 schedule (weekend / day off) => libur
     * - no check-in on a working day                              => alpha
     * - late minutes > 0                                          => terlambat
     * - otherwise                                                 => hadir
     */
    private function status(mixed $value, ?string $checkIn, int $late, ?string $scheduleStart, ?string $scheduleEnd): string
    {
        $value = $this->key($value);
        if (in_array($value, self::STATUSES, true)) {
            return $value;
        }

        if (! $checkIn) {
            $isDayOff = $scheduleStart === '00:00:00' && $scheduleEnd === '23:59:00';

            return $isDayOff ? 'libur' : 'alpha';
        }

        return $late > 0 ? 'terlambat' : 'hadir';
    }
}
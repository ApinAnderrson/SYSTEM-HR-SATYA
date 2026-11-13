<?php

namespace App\Http\Controllers;

use App\Models\LeaveRequest;
use App\Models\PermissionRequest;
use App\Models\User;
use Carbon\Carbon;
use Google\Client;
use Google\Service\Sheets;
use Google\Service\Sheets\ValueRange;
use Google\Service\Sheets\BatchClearValuesRequest;
use Google\Service\Sheets\BatchUpdateValuesRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Throwable;

class ExportDataController extends Controller
{
    private const LEAVE_SHEET = 'Pengajuan Cuti';
    private const PERMISSION_SHEET = 'Izin / Sakit';
    private const SUMMARY_SHEET = 'Summary';

    public function exportToGoogleSheets(Request $request)
    {
        $validated = $request->validate([
            'date_from' => ['required', 'date'],
            'date_end' => [
                'required',
                'date',
                'after_or_equal:date_from',
            ],
        ]);

        try {
            // 1. Initialize Google Sheets API
            $service = $this->getGoogleSheetsService();

            $spreadsheetId = config('services.google.spreadsheet_id')
                ?? env('GOOGLE_SHEETS_ID');

            if (!$spreadsheetId) {
                throw new \Exception('Google Spreadsheet ID is missing.');
            }

            $dateFrom = $validated['date_from'];
            $dateEnd = $validated['date_end'];

            $period = $this->formatDate($dateFrom)
                . ' to '
                . $this->formatDate($dateEnd);

            // 2. Retrieve database records
            $leaves = $this->getLeaveRequests($dateFrom, $dateEnd);

            $permissions = $this->getPermissionRequests(
                $dateFrom,
                $dateEnd
            );

            $employees = $this->getActiveEmployeeRequests();
            // Group leave requests by employee ID
            $leaveByEmployee = $leaves->groupBy(
                fn ($leave) => $leave->userLeaveRequest?->id
            );

            // Group permission requests by employee ID
            $permissionByEmployee = $permissions->groupBy(
                fn ($permission) => $permission->userPermissionRequest?->id
            );

            // 3. Prepare report data
            $leaveData = $this->prepareLeaveData($leaves);

            $permissionData = $this->preparePermissionData(
                $permissions
            );
            
            $summaryData = $this->prepareSummaryData(
                $employees,
                $leaveByEmployee,
                $permissionByEmployee,
            );

            // 4. Calculate summaries
            $leaveSummary = [
                'requests' => $leaves->count(),
                'days' => $leaves->sum('total_days'),
            ];

            $permissionSummary = [
                'requests' => $permissions->count(),
                'days' => $permissions->sum('total_days'),
            ];

            $Summary = [
                'employees' => $employees->count(),
            ];

            // 5. Prepare all spreadsheet updates
            $updates = array_merge(
                $this->buildLeaveReport(
                    $period,
                    $leaveSummary,
                    $leaveData
                ),
                $this->buildPermissionReport(
                    $period,
                    $permissionSummary,
                    $permissionData
                ),
                $this->buildSummaryReport(
                    $period,
                    $Summary,
                    $summaryData,
                )
            );

            // 6. Clear previous records from both worksheets
            $clearRequest = new BatchClearValuesRequest([
                'ranges' => [
                    "'" . self::LEAVE_SHEET . "'!A8:J",
                    "'" . self::PERMISSION_SHEET . "'!A8:G",
                    "'" . self::SUMMARY_SHEET . "'!A8:F"
                ],
            ]);

            $service->spreadsheets_values->batchClear(
                $spreadsheetId,
                $clearRequest
            );

            // 7. Update both worksheets in ONE API request
            $batchRequest = new BatchUpdateValuesRequest([
                'valueInputOption' => 'RAW',
                'data' => $updates,
            ]);

            $result = $service->spreadsheets_values->batchUpdate(
                $spreadsheetId,
                $batchRequest
            );

            Log::info('Google Sheets export completed', [
                'leave_requests' => $leaveSummary['requests'],
                'leave_days' => $leaveSummary['days'],
                'permission_requests' => $permissionSummary['requests'],
                'permission_days' => $permissionSummary['days'],
                'updated_cells' => $result->getTotalUpdatedCells(),
            ]);
 
            // 8. Redirect to Google Sheets
            return Inertia::location(
                "https://docs.google.com/spreadsheets/d/{$spreadsheetId}/edit"
            );

        } catch (Throwable $e) {

            Log::error('Google Sheets Export Failed', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);

            return back()->withErrors([
                'message' => 'Export failed: ' . $e->getMessage(),
            ]);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Google Sheets Initialization
    |--------------------------------------------------------------------------
    */

    private function getGoogleSheetsService(): Sheets
    {
        $credentials = storage_path(
            'app/google/google-sheets.json'
        );

        $certificate = storage_path(
            'app/google/cacert.pem'
        );

        if (!file_exists($credentials)) {
            throw new \Exception('Google credentials not found.');
        }

        if (!is_readable($certificate)) {
            throw new \Exception('SSL certificate not found or unreadable.');
        }

        $client = new Client();

        $client->setAuthConfig($credentials);

        $client->addScope(Sheets::SPREADSHEETS);

        $client->setHttpClient(
            new \GuzzleHttp\Client([
                'verify' => $certificate,
                'timeout' => 60,
                'connect_timeout' => 15,
            ])
        );

        return new Sheets($client);
    }

    /*
    |--------------------------------------------------------------------------
    | Database Queries
    |--------------------------------------------------------------------------
    */

    private function getLeaveRequests($dateFrom, $dateEnd)
    {
        return LeaveRequest::query()
            ->where('status', 'approved')
            ->whereDate('start_date', '<=', $dateEnd)
            ->whereDate('return_to_work_date', '>=', $dateFrom)
            ->with([
                'userLeaveRequest:id,name',
                'substitute:id,name',
                'leaveType',
            ])
            ->orderBy('start_date')
            ->get();
    }

    private function getPermissionRequests($dateFrom, $dateEnd)
    {
        return PermissionRequest::query()
            ->where('status', 'approved')
            ->whereDate('permission_date_from', '<=', $dateEnd)
            ->whereDate('permission_date_to', '>=', $dateFrom)
            ->with([
                'userPermissionRequest:id,name',
            ])
            ->orderBy('permission_date_from')
            ->get();
    }
    
    private function getActiveEmployeeRequests()
    {
        return User::query()
            ->where('is_active', 1)
            ->get();
    }

    /*
    |--------------------------------------------------------------------------
    | Data Preparation
    |--------------------------------------------------------------------------
    */

    private function prepareLeaveData($leaves): array
    {
        return $leaves->values()
            ->map(function ($leave, $index) {
                return [
                    $index + 1,
                    $leave->userLeaveRequest?->name ?? '-',
                    $this->formatDate($leave->start_date),
                    $this->formatDate($leave->return_to_work_date),
                    $leave->leaveType?->name ?? '-',
                    $leave->total_days ?? 0,
                    $leave->is_block_leave ? 'Ya' : 'Tidak',
                    $leave->leave_details ?? '-',
                    $leave->substitute?->name ?? '-',
                    $leave->handover_notes ?? '-',
                ];
            })
            ->all();
    }

    private function preparePermissionData($permissions): array
    {
        // dd($permissions);
        return $permissions->values()
            ->map(function ($permission, $index) {
                return [
                    $index + 1,
                    $permission->userPermissionRequest?->name ?? '-',
                    $this->formatDate($permission->permission_date_from),
                    $this->formatDate($permission->permission_date_to),
                    $permission->permission_time_from ?? '00:00',
                    $permission->permission_time_to ?? '23:59',
                    $permission->perpose_of_permission ?? '-',
                ];
            })
            ->all();
    }
    
    private function prepareSummaryData($employees, $leaveByEmployee, $permissionByEmployee): array
    {
        // dd($permissions);
        return $employees->values()
            ->map(function ($employee, $index) use ($leaveByEmployee, $permissionByEmployee) {
                $employeeLeaves = $leaveByEmployee->get($employee->id, collect());
                $employeePermissions = $permissionByEmployee->get($employee->id, collect());

                return [
                    $index + 1,
                    $employee->name,
                    $employeeLeaves->count(),
                    $employeePermissions->count(),
                ];
            })
            ->all();
    }

    /*
    |--------------------------------------------------------------------------
    | Leave Report Template
    |--------------------------------------------------------------------------
    */

    private function buildLeaveReport(
        string $period,
        array $summary,
        array $data
    ): array {
        $sheet = "'" . self::LEAVE_SHEET . "'";

        return [
            $this->makeRange(
                "{$sheet}!A1",
                [['ATTENDANCE & LEAVE REPORT']]
            ),

            $this->makeRange(
                "{$sheet}!A2",
                [
                    [
                        "Period: {$period} • BPR Satya Mitra Andalan"
                    ]
                ]
            ),

            $this->makeRange(
                "{$sheet}!B4",
                [['TOTAL PENGAJUAN CUTI']]
            ),

            $this->makeRange(
                "{$sheet}!F4",
                [['TOTAL HARI CUTI']]
            ),

            $this->makeRange(
                "{$sheet}!B5",
                [[$summary['requests']]]
            ),

            $this->makeRange(
                "{$sheet}!F5",
                [[$summary['days']]]
            ),

            $this->makeRange(
                "{$sheet}!A7",
                [
                    [
                        'No',
                        'Nama Karyawan',
                        'Tanggal Mulai',
                        'Tanggal Selesai',
                        'Jenis Cuti',
                        'Total Hari',
                        'BlockLeave',
                        'Alasan Cuti',
                        'Pengganti',
                        'Catatan',
                    ]
                ]
            ),

            $this->makeRange(
                "{$sheet}!A8",
                $data ?: []
            ),
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | Permission Report Template
    |--------------------------------------------------------------------------
    */

    private function buildPermissionReport(
        string $period,
        array $summary,
        array $data
    ): array {
        $sheet = "'" . self::PERMISSION_SHEET . "'";

        return [
            $this->makeRange(
                "{$sheet}!A1",
                [['IZIN / SAKIT REPORT']]
            ),

            $this->makeRange(
                "{$sheet}!A2",
                [
                    [
                        "Period: {$period} • BPR Satya Mitra Andalan"
                    ]
                ]
            ),

            $this->makeRange(
                "{$sheet}!B4",
                [['TOTAL PENGAJUAN IZIN / SAKIT']]
            ),

            $this->makeRange(
                "{$sheet}!F4",
                [['TOTAL HARI IZIN / SAKIT']]
            ),

            $this->makeRange(
                "{$sheet}!B5",
                [[$summary['requests']]]
            ),

            $this->makeRange(
                "{$sheet}!F5",
                [[$summary['days']]]
            ),

            $this->makeRange(
                "{$sheet}!A7",
                [
                    [
                        'No',
                        'Nama Karyawan',
                        'Tanggal Mulai',
                        'Tanggal Selesai',
                        'Jam Mulai',
                        'Jam Selesai',
                        'Alasan',
                    ]
                ]
            ),

            $this->makeRange(
                "{$sheet}!A8",
                $data ?: []
            ),
        ];
    }

    private function buildSummaryReport(
        string $period,
        array $summary,
        array $data
    ): array {
        $sheet = "'" . self::SUMMARY_SHEET . "'";

        return [
            $this->makeRange(
                "{$sheet}!B2",
                [['BPR SATYA MITRA ANDALAN — RINGKASAN KEHADIRAN & CUTI']]
            ),

            $this->makeRange(
                "{$sheet}!B3",
                [["Period: {$period} • BPR Satya Mitra Andalan"]]
            ),

            // Total active employees
            $this->makeRange(
                "{$sheet}!B5",
                [['TOTAL KARYAWAN AKTIF']]
            ),

            $this->makeRange(
                "{$sheet}!B6",
                [[$summary['employees']]]
            ),

            // Employee statistics header
            $this->makeRange(
                "{$sheet}!A9",
                [
                    [
                        'No',
                        'Nama Karyawan',
                        'Total Cuti',
                        'Total Izin / Sakit',
                    ]
                ]
            ),

            // Employee statistics data
            $this->makeRange(
                "{$sheet}!A10",
                $data ?: []
            ),
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | Reusable Helpers
    |--------------------------------------------------------------------------
    */

    private function makeRange(string $range, array $values): ValueRange
    {
        return new ValueRange([
            'range' => $range,
            'values' => $values,
        ]);
    }

    private function formatDate($date): string
    {
        if (!$date) {
            return '-';
        }

        return Carbon::parse($date)
            ->locale('id')
            ->translatedFormat('d F Y');
    }
}
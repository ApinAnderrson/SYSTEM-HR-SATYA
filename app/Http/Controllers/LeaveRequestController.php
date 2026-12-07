<?php

namespace App\Http\Controllers;

use App\Models\Calendar;
use App\Models\EmployeeApprovalHierarchy;
use App\Models\EmployeeHierarchy;
use App\Models\leave_types;
use App\Models\LeaveApproval;
use App\Models\LeaveRequest;
use App\Models\User;
use App\Notifications\LeaveRequest as NotificationsLeaveRequest;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Throwable;

class LeaveRequestController extends Controller
{
    public function create()
    {
        $holidays = Calendar::where('category', 'Libur')->get();
        // dd($holiday);
        return Inertia::render('MainMenu/Leave/LeaveRequest', [
            'employees' => User::query()
                ->select('id', 'name', 'hierarchy', 'position_name', 'office')
                ->where('name', '!=', 'admin')
                ->where('is_active', true)
                ->get(),

            'holidays' => $holidays,

            'leaveTypes' => leave_types::all(),
        ]);
    }

    public function store(Request $request, NotificationService $notificationService)
    {
        $data = $request->validate([
            'user_id' => ['required'],
            // 'user_id.id' => ['required', 'exists:users,id'],

            'leave_type_id' => ['required', 'exists:leave_types,id'],
            'total_days' => ['required', 'integer', 'min:1'],
            'is_block_leave' => ['required', 'boolean'],
            'leave_details' => ['required', 'string'],
            'start_date' => ['required', 'date'],
            'return_to_work_date' => ['required', 'date', 'after:start_date'],

            'substitute_user_id' => ['required', 'exists:users,id'],
            'handover_notes' => ['nullable', 'string'],
        ]);

        // (Opsional) $leaveType bisa digunakan jika nanti butuh validasi kuota cuti
        
        
        
        try {
            DB::transaction(function () use ($data, $notificationService) {
                $leaveType = leave_types::where('id', $data['leave_type_id'])->first();
        
                if($leaveType->name !== 'tahunan') {
                    $leaveRequestTotalDays = $data['total_days'];
                    $leaveQuotaDays = $leaveType->days;
                    // dd($leaveRequestTotalDays, $leaveQuotaDays);
                    if($leaveRequestTotalDays > $leaveQuotaDays) {
                        throw ValidationException::withMessages([
                            'total_days' => 'Jumlah hari cuti melebihi cuti yang seharusnya yang tersedia.',
                        ]);
                    }
                }


                $employee = User::query()
                    ->whereKey($data['user_id'])
                    ->where('is_active', true)
                    ->first();


                if (!$employee) {
                    throw ValidationException::withMessages([
                        'user_id' => 'Karyawan tidak ditemukan atau sudah tidak aktif.',
                    ]);
                }
                

                $stage = strtolower(trim((string) $employee->hierarchy));

                // Direksi dan admin tidak melalui alur persetujuan.
                $isAutoApproved = in_array($stage, ['direksi'], true);

                // FIX 1: Inisialisasi awal variabel $approvers agar aman digunakan di bawah
                $approvers = collect();

                if (!$isAutoApproved) {
                    $hierarchy = EmployeeApprovalHierarchy::query()
                        ->where(
                            'requester_position_name',
                            $employee->position_name
                        )
                        ->where(
                            'requester_office',
                            $employee->office
                        )
                        ->first();

                    // dd($hierarchy);

                    if (!$hierarchy) {
                        throw ValidationException::withMessages([
                            'approval' => 'Jalur persetujuan karyawan belum diatur.',
                        ]);
                    }

                    // Urutan kandidat mengikuti jabatan pengaju.
                    // Pastikan di sini kolom database director_1, director_2, dll. tidak tertukar/ganda
                    $candidates = match ($stage) {
                        'admin', 'staff', 'individu' => [
                            [
                                'id' => $hierarchy->kabag_user_id,
                                'stage' => 'kabag',
                            ],
                            [
                                'id' => $hierarchy->manager_user_id,
                                'stage' => 'manajer',
                            ],
                            [
                                'id' => $hierarchy->director_1_user_id,
                                'stage' => 'direksi',
                            ],
                            // Periksa apakah baris ini harusnya director_2_user_id?
                            [
                                'id' => $hierarchy->director_2_user_id ?? $hierarchy->director_1_user_id,
                                'stage' => 'direksi',
                            ],
                        ],

                        'kepala bagian', 'kabag' => [
                            [
                                'id' => $hierarchy->manager_user_id,
                                'stage' => 'manajer',
                            ],
                            [
                                'id' => $hierarchy->director_1_user_id,
                                'stage' => 'direksi',
                            ],
                            [
                                'id' => $hierarchy->director_2_user_id ?? $hierarchy->director_1_user_id,
                                'stage' => 'direksi',
                            ],
                        ],

                        'manajer', 'manager' => [
                            [
                                'id' => $hierarchy->director_1_user_id,
                                'stage' => 'direksi',
                            ],
                            [
                                'id' => $hierarchy->director_2_user_id ?? $hierarchy->director_1_user_id,
                                'stage' => 'direksi',
                            ],
                            [
                                'id' => $hierarchy->director_3_user_id ?? $hierarchy->director_1_user_id,
                                'stage' => 'direksi',
                            ],
                        ],

                        default => throw ValidationException::withMessages([
                            'approval' => 'Hierarki karyawan tidak dikenali.',
                        ]),
                    };

                    $approvers = collect($candidates)
                        ->filter(
                            fn($candidate) =>
                                filled($candidate['id'])
                                && (string) $candidate['id']
                                !== (string) $employee->id
                        )
                        ->filter(
                            fn($candidate) => User::query()
                                ->whereKey($candidate['id'])
                                ->where('is_active', true)
                                ->exists()
                        )
                        ->take(3)
                        ->values();

                    // FIX 2: Sesuaikan pesan error dengan batas minimal angka count (< 3 berarti butuh 3)
                    if ($approvers->count() < 3) {
                        throw ValidationException::withMessages([
                            'approval' => 'Diperlukan minimal 3 approver aktif yang berbeda.',
                        ]);
                    }
                }

                if (!$isAutoApproved && $approvers->isNotEmpty()) {
                    $firstApproverId = $approvers->first()['id'];
                    $approverUser = User::find($firstApproverId);
                    // dd($approverUser);

                    $notificationService->sendLeaveRequestNotification($approverUser, $data, $employee);
                }

                $leaveRequest = LeaveRequest::create([
                    'user_id' => $employee->id,
                    'leave_type_id' => $data['leave_type_id'],
                    'total_days' => $data['total_days'],
                    'is_block_leave' => $data['is_block_leave'],
                    'leave_details' => $data['leave_details'],
                    'start_date' => $data['start_date'],
                    'return_to_work_date' => $data['return_to_work_date'],
                    'substitute_user_id' => $data['substitute_user_id'] ?? null,
                    'handover_notes' => $data['handover_notes'] ?? null,
                    'submitted_at' => now(),

                    'status' => $isAutoApproved ? 'approved' : 'pending',
                    'current_approval_stage' => $isAutoApproved
                        ? 'completed'
                        : $approvers->first()['stage'],

                    'rejection_note' => null,
                ]);

                foreach ($approvers as $index => $approver) {
                    LeaveApproval::create([
                        'leave_request_id' => $leaveRequest->id,
                        'approver_user_id' => $approver['id'],
                        'step_order' => $index + 1,
                        'status' => $index === 0 ? 'pending' : 'waiting',
                    ]);
                }

                
            });

            return back()->with(
                'success',
                'Pengajuan cuti berhasil terkirim!'
            );

        } catch (ValidationException $e) {
            throw $e;

        } catch (Throwable $e) {
            // FIX 3: Tangani error umum dengan aman kembali ke form tanpa merusak aplikasi
            report($e);

            return back()
                ->withErrors([
                    'approval' => 'Pengajuan cuti gagal disimpan. Terjadi kesalahan pada sistem.',
                ])
                ->withInput();
        }
    }
}
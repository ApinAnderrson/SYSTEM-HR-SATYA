<?php

namespace App\Http\Controllers;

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
        return Inertia::render('MainMenu/Leave/LeaveRequest', [
            'employees' => User::query()
                ->select('id', 'name', 'hierarchy', 'position_name', 'office')
                ->where('name', '!=', 'admin')
                ->where('is_active', true)
                ->get(),

            'leaveTypes' => leave_types::query()
                ->select('id', 'name')
                ->get(),
        ]);
    }

    public function store(Request $request, NotificationService $notificationService)
    {
        $data = $request->validate([
            'user_id' => ['required', 'array'],
            'user_id.id' => ['required', 'exists:users,id'],

            'leave_type_id' => ['required', 'exists:leave_types,id'],
            'total_days' => ['required', 'integer', 'min:1'],
            'is_block_leave' => ['required', 'boolean'],
            'leave_details' => ['required', 'string'],
            'start_date' => ['required', 'date'],
            'return_to_work_date' => ['required', 'date', 'after:start_date'],

            'substitute_user_id' => ['required', 'exists:users,id'],
            'handover_notes' => ['nullable', 'string'],
        ]);

        $leaveType = leave_types::where('id', $request->leave_type_id)->first();

        // dd($leaveType->name);

        try {
            DB::transaction(function () use ($data, $notificationService) {
                $employee = User::query()
                    ->whereKey($data['user_id']['id'])
                    ->where('is_active', true)
                    ->first();

                if (!$employee) {
                    throw ValidationException::withMessages([
                        'user_id' => 'Karyawan tidak ditemukan atau sudah tidak aktif.',
                    ]);
                }

                $stage = strtolower(trim((string) $employee->hierarchy));

                // Direksi dan admin tidak melalui alur persetujuan.
                $isAutoApproved = in_array($stage, ['direksi', 'admin'], true);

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
                    
                    

                    if (!$hierarchy) {
                        throw ValidationException::withMessages([
                            'approval' => 'Jalur persetujuan karyawan belum diatur.',
                        ]);
                    }

                    // Urutan kandidat mengikuti jabatan pengaju.
                    $candidates = match ($stage) {
                        'staff', 'individu' => [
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
                            [
                                'id' => $hierarchy->director_1_user_id,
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
                                'id' => $hierarchy->director_1_user_id,
                                'stage' => 'direksi',
                            ],
                        ],

                        'manajer', 'manager' => [
                            [
                                'id' => $hierarchy->director_1_user_id,
                                'stage' => 'direksi',
                            ],
                            [
                                'id' => $hierarchy->director_1_user_id,
                                'stage' => 'direksi',
                            ],
                            [
                                'id' => $hierarchy->director_1_user_id,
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
                    
                    if ($approvers->count() < 3) {
                        throw ValidationException::withMessages([
                            'approval' => 'Diperlukan dua approver aktif yang berbeda.',
                        ]);
                    }
                }
                // dd($approverUser);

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

                if (!$isAutoApproved && $approvers->isNotEmpty()) {
                    $firstApproverId = $approvers->first()['id'];
                    $approverUser = User::find($firstApproverId);
                    
                    $notificationService->sendLeaveRequestNotification($approverUser, $data, $employee);
                }
            });




            return back()->with(
                'success',
                'Pengajuan cuti berhasil terkirim!'
            );

        } catch (ValidationException $e) {
            // Pesan yang kita buat sendiri dikirim ke errors di Inertia.
            throw $e;

        } catch (Throwable $e) {
            // Detail error hanya masuk ke log server.
            report($e);

            return $e;

            // return back()
            //     ->withErrors([
            //         'approval' => 'Pengajuan cuti gagal disimpan. Silakan coba lagi atau hubungi admin.',
            //     ])
            //     ->withInput();
        }
    }
}
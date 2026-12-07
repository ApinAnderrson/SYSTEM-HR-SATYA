<?php

namespace App\Http\Controllers;

use App\Models\EmployeeApprovalHierarchy;
use App\Models\LeaveApproval;
use App\Models\LeaveRequest;
use App\Models\Overtime;
use App\Models\OvertimeApproval;
use App\Models\PermissionApproval;
use App\Models\PermissionRequest;
use App\Models\User;
use App\Notifications\NotificationOvertimeRequest;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Throwable;

class OvertimeController extends Controller
{
    public function create(){
        $employees = User::where('is_active', 1)->get();

        return Inertia::render('MainMenu/Overtime/OvertimeRequest', [
            'employees' => $employees,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'overtime_employee' => 'required',
            'overtime_date' => 'required|date',
            'start_time' => 'required',
            'end_time' => 'required',
            'task_description' => 'required|string',
        ]);


        try {
            
            DB::transaction(function () use ($data) {
                
                
                $employee = User::
                where('id', $data['overtime_employee'])
                ->where('is_active', 1)
                ->first();
                

                $userId = Auth::user();

                if (!$employee) {
                    throw ValidationException::withMessages([
                        'user_id' => 'Karyawan tidak ditemukan atau sudah tidak aktif.',
                    ]);
                }


                $stage = strtolower(trim((string) $employee->hierarchy));

                // Direksi dan admin tidak melalui alur persetujuan.
                // $isAutoApproved = in_array($stage, ['direksi', 'admin'], true);

                // dd($employee);
                


                // if (!$isAutoApproved) {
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
                            [
                                'id' => $hierarchy->director_2_user_id,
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
                                'id' => $hierarchy->director_2_user_id,
                                'stage' => 'direksi',
                            ],
                        ],

                        'manajer', 'manager' => [
                            [
                                'id' => $hierarchy->director_1_user_id,
                                'stage' => 'direksi',
                            ],
                            [
                                'id' => $hierarchy->director_2_user_id,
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
                        ->unique(fn($candidate) => (string) $candidate['id'])
                        ->filter(
                            fn($candidate) => User::query()
                                ->whereKey($candidate['id'])
                                ->where('is_active', true)
                                ->exists()
                        )
                        ->take(1)
                        ->values();
                    
                    // dd($approvers);

                // if ($approvers->count() < 2) {
                //         throw ValidationException::withMessages([
                //             'approval' => 'Diperlukan dua approver aktif yang berbeda.',
                //         ]);
                //     }
                // }

                
                
                $overtimeRequest = Overtime::create([
                    'overtime_employee' => $data['overtime_employee'],
                    'overtime_date' => $data['overtime_date'],
                    'start_time' => $data['start_time'],
                    'end_time' => $data['end_time'],
                    'task_description' => $data['task_description'],
                    'status' => 'pending',
                    'created_by' => $userId->id,
                    ]);

                // foreach ($approvers as $index => $approver) {
                OvertimeApproval::create([
                    'overtime_id' => $overtimeRequest->id,
                    'approver_id' => $approvers[0]['id'],
                    'approver_stage' => 'assigner',
                    'status' => $approvers[0]['id'] === $userId->id ? 'approved' : 'pending',
                    // 'status' => $index === 0 ? 'pending' : 'waiting',
                ]);
                // }

                OvertimeApproval::create([
                    'overtime_id' => $overtimeRequest->id,
                    'approver_id' => $data['overtime_employee'],
                    'approver_stage' => 'officer',
                    'status' => $data['overtime_employee'] === $userId->id ? 'approved' : 'waiting',
                ]);

                OvertimeApproval::create([
                    'overtime_id' => $overtimeRequest->id,
                    'approver_id' => $hierarchy->manager_user_id,
                    'approver_stage' => 'acknowledged',
                    'status' => $hierarchy->manager_user_id === $userId->id ? 'approved' : 'waiting',
                ]);
                OvertimeApproval::create([
                    'overtime_id' => $overtimeRequest->id,
                    'approver_id' => $hierarchy->director_1_user_id,
                    'approver_stage' => 'approved',
                    'status' => $hierarchy->director_1_user_id === $userId->id ? 'approved' : 'waiting',
                ]);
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

            return back()
                ->withErrors([
                    'approval' => 'Pengajuan cuti gagal disimpan. Silakan coba lagi atau hubungi admin.',
                ])
                ->withInput();
        }
    }

    public function approveOvertime(Request $request, $id){
        $userId = Auth::user();
        $overtimeApproval = OvertimeApproval::where('id', $id)->where('approver_id', $userId->id)->first();
        $overtimeRequest = Overtime::where('id', $overtimeApproval->overtime_id)->firstOrFail();
        // dd($overtimeApproval, $id);
        
        if($overtimeApproval->approver_stage === 'assigner'){
            $nextApprover = OvertimeApproval::where('overtime_id', $overtimeRequest->id)->where('status', 'waiting')->first();
            // dd($nextApprover);
            if($nextApprover->approver_id !== $userId->id){
                $nextApprover->update([
                    'status' => 'pending'
                ]);
            }
            if($nextApprover->approver_id === $userId->id){
                $nextApprover->update([
                    'status' => 'approved'
                ]);
                $secondNextApprover = OvertimeApproval::where('overtime_id', $overtimeRequest->id)->where('status', 'waiting')->first();
                $secondNextApprover->update([
                    'status' => 'pending'
                ]);
            }
        } else if($overtimeApproval->approver_stage === 'officer'){
            $nextApprover = OvertimeApproval::where('overtime_id', $overtimeRequest->id)->where('status', 'waiting')->first();
            $nextApprover->update([
                'status' => 'pending'
            ]);
        } else if($overtimeApproval->approver_stage === 'acknowledged'){
            $nextApprover = OvertimeApproval::where('overtime_id', $overtimeRequest->id)->where('status', 'waiting')->first();
            $nextApprover->update([
                'status' => 'pending'
            ]);
        } else if($overtimeApproval->approver_stage ==='approved'){
            $overtimeRequest->update([
                'status' => 'approved'
            ]);
        }

        $overtimeApproval->update([
            'status' => 'approved'
        ]);

        return back()->with('Overtime berhasil di approve.');
    }
    
    public function rejectOvertime(Request $request, $id){
        $userId = Auth::user();
        $overtimeApproval = OvertimeApproval::where('id', $id)->where('approver_id', $userId->id)->first();
        $overtimeRequest = Overtime::where('id', $overtimeApproval->overtime_id)->firstOrFail();
        $allOvertimeApproval = OvertimeApproval::where('overtime_id', $overtimeRequest['id'])->where('status', '!=', 'approved')->get();
        
        foreach ($allOvertimeApproval as $key => $value) {
            $value->update([
                'status' => 'rejected'
            ]);
        }

        $overtimeRequest->update([
            'status' => 'rejected'
        ]);

        return back()->with('Overtime berhasil di approve.');
    }
}

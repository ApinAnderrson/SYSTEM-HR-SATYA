<?php

namespace App\Http\Controllers;

use App\Models\EmployeeApprovalHierarchy;
use App\Models\EmployeeHierarchy;
use App\Models\RebalanceHierarchy;
use App\Models\RebalanceLeave;
use App\Models\User;
use App\Notifications\NotificationApprove;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class MutationLeaveController extends Controller
{
    public function index(Request $request){

        $employees = User::where('is_active', 1)
            ->orderBy('nik')->get();

        $employeesHierarchy = EmployeeHierarchy::all();
            // dd($employees);

        return Inertia::render('MainMenu/Leave/MutationLeave', [
            'employees' => $employees,
            'employeeHierarchy' => $employeesHierarchy,
        ]);
    }

    public function applyLeaveBalance(Request $request , NotificationService $notificationService){
        $request->validate([
            'type' => 'string|required',
            'amount' => 'integer|required',
            'reason' => '',
            'hierarchy' => 'required',
            'adjustment_user' => 'required',
        ]);
        
        
        $user = Auth::user();
        
        
        $stage = strtolower(trim((string) $user->hierarchy));
        

        $hierarchy = EmployeeApprovalHierarchy::
            where(
                'requester_position_name',
                $user->position_name,
            )
            ->where(
                'requester_office',
                $user->office
            )
            ->first();
        
        // dd($stage);
            
        if($hierarchy == null) {
            return back()->withErrors([
                'approval' => 'Jalur persetujuan karyawan belum diatur'
            ]);
        }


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
                ])
        };

        // dd($candidates);

        $approvers = collect($candidates)
            ->filter(function ($candidate) use ($user) {
                return is_array($candidate)
                    && filled($candidate['id'] ?? null)
                    && (string) $candidate['id'] !== (string) $user->id;
            })
            ->unique(function ($candidate) {
                return (string) $candidate['id'];
            })
            ->filter(function ($candidate) {
                return User::where('id', $candidate['id'])
                    ->where('is_active', true)
                    ->exists();
            })
            ->take(1)
            ->values();
            
        $firstApproval = $approvers->first();

        if($approvers->count() < 1) {
            throw ValidationException::withMessages([
                'approval' => 'Diperlukan setidaknya satu approval aktif.'
            ]);
        }

        $approverUser = User::where('id', $firstApproval['id'])->first();

        
        // dd($request->adjustment_user);

        RebalanceLeave::create([
            'type' => $request->type,
            'amount' => $request->amount,
            'request_by' => $user->id,
            'reason' => $request->reason,
            'hierarchy' => $request->hierarchy,
            'adjustment_user' => $request->adjustment_user === "all" ? "all" : $request->adjustment_user['id'],
            'approved_by' => $firstApproval['id'],
        ]);
            
        $notificationService->sendMutationNotification(
            $approverUser, 
            $request->amount, 
            $user->name, 
            Str::title($request->type), 
            $request->adjustment_user === 'all' ? 'Semua ' . $request->hierarchy : Str::ucwords($request->adjustment_user['name']));


        return back()->with('message', 'Berhasil reset cuti karyawan');
    }

    public function approveReset(Request $request, $id, NotificationService $notificationService){

    $user = Auth::user();
        $rebalance = RebalanceLeave::where('id', $id)->first();
        $employee = User::where('is_active', 1)
            ->where('hierarchy', $rebalance['hierarchy'])
            ->get();
        // dd($request, $rebalance, $employee);

        foreach ($employee as $key => $value) {
            // dd($value, $rebalance->amount);
            $value->update([
                'remaining_annual_leave' => $rebalance->amount,
            ]);
        }

        if ($rebalance) {
            $notificationService->sendApprovalNotification(
                $user, 
                $rebalance->request_by, 
                'Reset Cuti ' . $rebalance['hierarchy']
            );
        }

        // dd($rebalance);
        $rebalance->update([
            'status' => 'approved',
        ]);


        return back()->with('message', 'Berhasil reset cuti karyawan');
    }

    public function rejectReset(Request $request, $id){

        $user = Auth::user();
        $balance = RebalanceLeave::where('id', $id)->first();

        $balance->update([
            'status' => 'rejected',
        ]);

        if ($balance) {
            $requestorUser = User::where('id', $balance['request_by'])->first();
            if ($requestorUser) {
                $requestorUser->notify(new NotificationApprove(
                    approverName: $user->name,
                    approverPosition: $user->position_name,
                    employeeName: $requestorUser['name'],
                    type: 'penyesuaian cuti',
                ));
            }
        }
        

        return back()->with('message', 'Berhasil reset cuti karyawan');
    }
    
    public function approveChangeEmployeeLeave(Request $request, $id, NotificationService $notificationService){

        $user = Auth::user();
        $rebalance = RebalanceLeave::where('id', $id)->with('adjustmentUserData')->first();
        // dd($rebalance->adjustmentUserData->name);
        $employee = User::where('is_active', 1)
            ->where('id', $rebalance['adjustment_user'])
            ->first();
        // dd($request, $rebalance, $employee);

        // foreach ($employee as $key => $value) {
            // dd($value, $rebalance->amount);
            $employee->update([
                'remaining_annual_leave' => $rebalance->amount,
            ]);
        // }

        if ($rebalance) {
            $notificationService->sendApprovalNotification(
                $user, 
                $rebalance->request_by, 
                'Penyeseuaian Cuti ' . Str::ucwords($rebalance->adjustmentUserData->name)
            );
        }

        // dd($rebalance);
        $rebalance->update([
            'status' => 'approved',
        ]);


        return back()->with('message', 'Berhasil reset cuti karyawan');
    }

    public function rejectChangeEmployeeLeave(Request $request, $id, NotificationService $notificationService){

        $user = Auth::user();

        $rebalance = RebalanceLeave::where('id', $id)->with('adjustmentUserData')->first();
        // dd($rebalance);

        $rebalance->update([
            'status' => 'rejected'
        ]);

        $notificationService->sendRejectNotification(
            $user, 
            $rebalance->request_by,
            'Penyesuaian Cuti ' . Str::ucwords($rebalance->adjustmentUserData->name)
        );

        return back()->with('message', 'Berhasil menolak penyesuaian cuti karyawan');
    }


    public function rejectAdjustment(Request $request, $id){

        $user = Auth::user();
        $balance = RebalanceLeave::where('id', $id)->first();

        $balance->update([
            'status' => 'rejected',
        ]);

        if ($balance) {
            $requestorUser = User::where('id', $balance['request_by'])->first();
            if ($requestorUser) {
                $requestorUser->notify(new NotificationApprove(
                    approverName: $user->name,
                    approverPosition: $user->position_name,
                    employeeName: $requestorUser['name'],
                    type: 'penyesuaian cuti',
                ));
            }
        }
        

        return back()->with('message', 'Berhasil reset cuti karyawan');
    }

    public function applyChangeTotalHierarchy(Request $request, $id)
    {
        $request->validate([
            'type' => 'string|required',
            'amount' => 'integer|required',
            'reason' => '',
            'hierarchy' => 'required',
        ]);

        // dd($request);

        $user = Auth::user();


        $stage = strtolower(trim((string) $user->hierarchy));


        $hierarchy = EmployeeApprovalHierarchy::
            where(
                'requester_position_name',
                $user->position_name,
            )
            ->where(
                'requester_office',
                $user->office
            )
            ->first();

        // dd($stage);

        if ($hierarchy == null) {
            return back()->withErrors([
                'approval' => 'Jalur persetujuan karyawan belum diatur'
            ]);
        }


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
            ])
        };

        // dd($candidates);

        $approvers = collect($candidates)
            ->filter(function ($candidate) use ($user) {
                return is_array($candidate)
                    && filled($candidate['id'] ?? null)
                    && (string) $candidate['id'] !== (string) $user->id;
            })
            ->unique(function ($candidate) {
                return (string) $candidate['id'];
            })
            ->filter(function ($candidate) {
                return User::where('id', $candidate['id'])
                    ->where('is_active', true)
                    ->exists();
            })
            ->take(1)
            ->values();

        $firstApproval = $approvers->first();

        if ($approvers->count() < 1) {
            throw ValidationException::withMessages([
                'approval' => 'Diperlukan setidaknya satu approval aktif.'
            ]);
        }

        $annualLeaveBefore = EmployeeHierarchy::where('id', $id)->first();

        // dd($request->adjustment_user, $request->position_name);

        RebalanceHierarchy::create([
            'hierarchy_id' => $id,
            'requestor_id' => $user->id,
            'approve_by' => $firstApproval['id'],
            'amount_before' => $annualLeaveBefore->annual_leave_entitlement,
            // MASLAAH DISINI
            'amount_after' => $request->amount,
            'status' => 'pending',
            'reason' => $request->reason ?? '',
        ]);

        return back()->with('message', 'Berhasil reset cuti karyawan');
    }

    public function approveChangeTotalHierarchy(Request $request, $id, NotificationService $notificationService)
    {
        $user = Auth::user();
        // dd($id);
        $rebalance = RebalanceHierarchy::where('id', $id)->first();

        $updateHierarchy = EmployeeHierarchy::where('id', $rebalance->hierarchy_id)->first();

        $updateHierarchy->update([
            'annual_leave_entitlement' => $rebalance->amount_after
        ]);

        $rebalance->update([
            'status' => 'approved',
        ]);

        if ($rebalance) {
            // $requestorUser = User::where('id', $rebalance['request_by'])->first();
            $notificationService->sendApprovalNotification($user, $rebalance->requestor_id, 'Perubahan Total Cuti ' . $updateHierarchy->hierarchy_name);
        }

        return back()->with('message', 'Berhasil reset cuti karyawan');
    }

    public function rejectChangeTotalHierarchy(Request $request, $id)
    {

        $user = Auth::user();
        $balance = RebalanceLeave::where('id', $id)->first();

        $balance->update([
            'status' => 'rejected',
        ]);

        if ($balance) {
            $requestorUser = User::where('id', $balance['request_by'])->first();
            if ($requestorUser) {
                $requestorUser->notify(new NotificationApprove(
                    approverName: $user->name,
                    approverPosition: $user->position_name,
                    employeeName: $requestorUser['name'],
                    type: 'penyesuaian cuti',
                ));
            }
        }


        return back()->with('message', 'Berhasil reset cuti karyawan');
    }

    public function applyAllEmployeeLeave(Request $request, NotificationService $notificationService){
        $request->validate([
            'amount' => 'required',
            'reason' => ''
        ]);

        $user = Auth::user();

        $stage = strtolower(trim((string) $user->hierarchy));


        $hierarchy = EmployeeApprovalHierarchy::
            where(
                'requester_position_name',
                $user->position_name,
            )
            ->where(
                'requester_office',
                $user->office
            )
            ->first();

        // dd($stage);

        if ($hierarchy == null) {
            return back()->withErrors([
                'approval' => 'Jalur persetujuan karyawan belum diatur'
            ]);
        }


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
            ])
        };

        // dd($candidates);

        $approvers = collect($candidates)
            ->filter(function ($candidate) use ($user) {
                return is_array($candidate)
                    && filled($candidate['id'] ?? null)
                    && (string) $candidate['id'] !== (string) $user->id;
            })
            ->unique(function ($candidate) {
                return (string) $candidate['id'];
            })
            ->filter(function ($candidate) {
                return User::where('id', $candidate['id'])
                    ->where('is_active', true)
                    ->exists();
            })
            ->take(1)
            ->values();

        $firstApproval = $approvers->first();

        // dd($request->amount);

        RebalanceLeave::create([
            'type' => 'penyesuaian',
            'amount' => $request->amount,
            'request_by' => $user->id,
            'reason' => $request->reason,
            'hierarchy' => 'all',
            'adjustment_user' => 'all',
            'approved_by' => $firstApproval['id'],
        ]);

        $approverUser = User::where('id', $firstApproval['id'])->first();

        $notificationService->sendMutationNotification(
            $approverUser,
            Str::contains($request->amount, '-') ? $request->amount : '+' . $request->amount, // kasi + atau - kalau dia tambah dan kurang.
            $user->name,
            Str::title('penyesuaian'),
            'Semua karyawan di semua divisi'
        );
    }

    public function approveAllEmployeeLeave(Request $request, $id, NotificationService $notificationService){
        $user = Auth::user();

        $rebalance = RebalanceLeave::where('id', $id)->first();

        $employee = User::where('is_active', 1)->get();

        foreach ($employee as $key => $value) {
            $value->update([
                'remaining_annual_leave' => $value['remaining_annual_leave'] + $rebalance->amount 
            ]);
        }

        $rebalance->update([
            'status' => 'approved',
        ]);

        if ($rebalance) {
            // $requestorUser = User::where('id', $rebalance['request_by'])->first();
            $notificationService->sendApprovalNotification($user, $rebalance->request_by, 'penambahan / pengurangan cuti semua karyawan');
        }
    }
    
    public function rejectAllEmployeeLeave(Request $request, $id, NotificationService $notificationService){
        $user = Auth::user();

        $rebalance = RebalanceLeave::where('id', $id)->with('adjustmentUserData')->first();

        // dd($rebalance);

        $rebalance->update([
            'status' => 'rejected'
        ]);

        $notificationService->sendRejectNotification(
            $user,
            $rebalance->request_by,
            'penambahan / pengurangan cuti semua karyawan'
        );

        return back()->with('message', 'Berhasil menolak penyesuaian cuti karyawan');
    }
}

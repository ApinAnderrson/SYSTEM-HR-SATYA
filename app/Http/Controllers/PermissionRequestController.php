<?php

namespace App\Http\Controllers;

use App\Models\EmployeeApprovalHierarchy;
use App\Models\leave_types;
use App\Models\LeaveApproval;
use App\Models\PermissionApproval;
use App\Models\PermissionRequest;
use App\Models\User;
use App\Notifications\NotificationApprove;
use App\Notifications\NotificationPermissionRequest;
use App\Notifications\NotificationReject;
use App\Services\NotificationService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Throwable;

class PermissionRequestController extends Controller
{
    public function create(){
        return Inertia::render('MainMenu/Permission/PermissionRequest', [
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

        public function store(Request $request, NotificationService $notificationService){
            $data = $request->validate([
                'user_id' => 'required',
                'permission_date_from' => 'required|date',
                'permission_date_to' => 'required|date',
                'permission_time_from' => 'required',
                'permission_time_to' => 'required',
                'purpose_of_permission' => 'required|string',
                'address' => 'required|string',
                'telp_num' => 'required|string',
            ]);

            try{

                $hrd = User::where('position_name', 'HRD')->first();
                
                $hierarchy = EmployeeApprovalHierarchy::query()
                    ->where(
                        'requester_position_name',
                        $data['user_id']['position_name']
                    )
                    ->where(
                        'requester_office',
                        $data['user_id']['office']
                    )
                    ->first();

                    
                $stage = strtolower(trim((string) $data['user_id']['hierarchy']));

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
                            !== (string) $data['user_id']['id']
                    )
                    ->unique(fn($candidate) => (string) $candidate['id'])
                    ->filter(
                        fn($candidate) => User::query()
                            ->whereKey($candidate['id'])
                            ->where('is_active', true)
                            ->exists()
                    )
                    ->take(2)
                    ->values();


                if ($approvers->count() < 2) {
                    throw ValidationException::withMessages([
                        'approval' => 'Diperlukan dua approver aktif yang berbeda.',
                    ]);
                }

            // dd(User::where('id', $data['user_id'])->first());

            if ($approvers->isNotEmpty()) {
                $firstApproverId = data_get($approvers->first(), 'id');
                $firstApproverUser = User::find($firstApproverId);

                $employeeUser = User::where('id', $data['user_id'])->first();
                $employeeName = $employeeUser ? $employeeUser->name : 'N/A';
                // dd($employeeUser);

                $notificationService->sendPermissionNotification($firstApproverUser, $data, $employeeName);
            }

                $permissionRequest = PermissionRequest::create([
                    'request_by' => $data['user_id']['id'],
                    'permission_date_from' => $data['permission_date_from'],
                    'permission_date_to' => $data['permission_date_to'],
                    'permission_time_from' => $data['permission_time_from'],
                    'permission_time_to' => $data['permission_time_to'],
                    'purpose_of_permission' => $data['purpose_of_permission'],
                    'address' => $data['address'],
                    'telp_num' => $data['telp_num'],
                    'status' => 'pending',
                    'submitted_at' => Carbon::now(),
                ]);

                foreach ($approvers as $key => $value) {
                    // dd($permissionRequest->id, $value['id']);
                    PermissionApproval::create([
                        'permission_request_id' => $permissionRequest->id,
                        'approved_id' => $value['id'],
                        'stage' => $key == 0 ? 'acknowledged' : 'approved',
                        'status' => $key == 0 ? 'pending' : 'waiting',
                    ]);
                }
            $user = Auth::user();

            PermissionApproval::create([
                    'permission_request_id' => $permissionRequest->id,
                    'approved_id' => $hrd['id'],
                    'stage' => 'hrd',
                    'status' => 'waiting',
                ]);


            } catch (ValidationException $e) {
                throw ($e);
            } catch (Throwable $e){
                report($e);

                return back()
                    ->withErrors([
                        'approval' => 'Pengajuan cuti gagal disimpan. Silakan coba lagi atau hubungi admin.',
                    ])
                    ->withInput();
            }

            return back()->with('message', 'Berhasil disubmit');
        }

        public function approvePermission(Request $request, $id, NotificationService $notificationService){
            // dd($id);
            $user = Auth::user();
            $permissionApproval = PermissionApproval::where('id', $id)->where('approved_id', $user->id)->with('approvedId')->first();
            $permissionRequest = PermissionRequest::where('id', $permissionApproval->permission_request_id)->firstOrFail();
            // $allPermissionApproval = PermissionApproval::where('permission_rquest_id', $id)->get();

            $requestorUser = User::where('id', $permissionRequest->request_by)->first();

            if($permissionApproval->stage ==='acknowledged'){
                $nextApprover = PermissionApproval::where('permission_request_id', $permissionRequest->id)->where('stage', 'approved')->first();
                $nextApproverUser = User::where('id', $nextApprover['approved_id'])->first();
                $nextApprover->update([
                    'status' => 'pending'
                ]);
                $notificationService->sendPermissionNotification($nextApproverUser, $permissionRequest, $requestorUser->name);
            } else if ($permissionApproval->stage === 'approved'){
                $nextApprover = PermissionApproval::where('permission_request_id', $permissionRequest->id)->where('stage', 'hrd')->first();
                $nextApproverUser = User::where('id', $nextApprover['approved_id'])->first();
                $nextApprover->update([
                    'status' => 'pending'
                    ]);
                    $notificationService->sendApprovalNotification($user, $permissionRequest->request_by);
                    $notificationService->sendPermissionNotification($nextApproverUser, $permissionRequest, $requestorUser->name);
            } else if($permissionApproval->stage === 'hrd'){
                // dd($requestorUser,);
                $permissionRequest->update([
                    'status' => 'approved'
                ]);
            
            }

            $permissionApproval->update([
                'status' => 'approved',
            ]);

            // if ($permissionRequest) {
            //     $requestorUser = User::where('id', $permissionRequest['request_by'])->first();
            //     if ($requestorUser) {
            //         $requestorUser->notify(new NotificationApprove(
            //             approverName: $user->name,
            //             approverPosition: $user->position_name,
            //             employeeName: $requestorUser['name'],
            //             type: 'izin/sakit',
            //         ));
            //     }
            // }
            // dd($permissionApproval, $id, $permissionRequest);
        }
    public function rejectPermission(Request $request, $id, NotificationService $notificationService){
    
        $user = Auth::user();
        // 1. Use firstOrFail() to prevent errors if the record isn't found
        $permissionApproval = PermissionApproval::where('id', $id)
            ->where('approved_id', $user->id)
            ->firstOrFail();

        $permissionRequest = PermissionRequest::findOrFail($permissionApproval->permission_request_id);

        

        // 2. Combine identical conditions and use a single mass-update query
        // This replaces the get() + foreach loop, preventing multiple database queries
            PermissionApproval::where('permission_request_id', $permissionRequest->id)
                ->where('status', '!=', 'approved')
                ->update(['status' => 'rejected']);

        // 3. Update the main request (removed the redundant update inside the 'hrd' condition)
        $permissionRequest->update([
            'status' => 'rejected'
        ]);

        if ($permissionRequest) {
            $requestorUser = User::where('id', $permissionRequest['request_by'])->first();
            // dd($requestorUser);
            if ($requestorUser) {
                $requestorUser->notify(new NotificationReject(
                    rejectorName: $user->name,
                    rejectorPosition: $user->position_name,
                    employeeName: $requestorUser['name'],
                    type: 'izin/sakit',
                ));
            }
        }

        $notificationService->sendRejectNotification($user, $permissionRequest->request_by);

        // 4. Always return a response in a controller
        return back()->with('success', 'Pengajuan izin berhasil ditolak.');
    }
}
    
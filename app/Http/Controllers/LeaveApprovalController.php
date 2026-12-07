<?php

namespace App\Http\Controllers;

use App\Models\LeaveApproval;
use App\Models\LeaveRequest;
use App\Models\Overtime;
use App\Models\OvertimeApproval;
use App\Models\PermissionApproval;
use App\Models\PermissionRequest;
use App\Models\QuizApproval;
use App\Models\QuizRequest;
use App\Models\RebalanceHierarchy;
use App\Models\RebalanceLeave;
use App\Models\RebalanceLeaveApprovers;
use App\Models\User;
use App\Models\CareerLog;
use App\Notifications\NotificationApprove;
use App\Notifications\NotificationReject;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use App\Services\NotificationService;
use Illuminate\Pagination\LengthAwarePaginator;

class LeaveApprovalController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();

        $filter = $request->validate([
            'status' => [
                'nullable',
                Rule::in(['pending', 'waiting', 'approved', 'rejected']),
            ],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        $status = $filter['status'] ?? 'pending';
        $page = (int) ($filter['page'] ?? 1);
        $perPage = 10;

        // 1. Determine approver scope
        $isDireksi = $user->hierarchy === 'Direksi';
        $approverIds = $isDireksi
            ? User::where('hierarchy', 'Direksi')->where('is_active', true)->pluck('id')
            : collect([$user->id]);

        // Helper to query each approval stream
        $scopeQuery = function ($modelClass, string $approverColumn, array $relations = []) use ($isDireksi, $approverIds) {
            $query = $modelClass::query();
            if ($isDireksi) {
                $query->whereIn($approverColumn, $approverIds);
            } else {
                $query->where($approverColumn, $approverIds->first());
            }

            if (!empty($relations)) {
                $query->with($relations);
            }

            return $query;
        };

        // 2. Compute lightweight total counts for status tabs (direct SQL count)
        $statuses = ['pending', 'waiting', 'approved', 'rejected'];
        $counts = [];

        foreach ($statuses as $st) {
            $counts[$st] =
                $scopeQuery(LeaveApproval::class, 'approver_user_id')->where('status', $st)->count() +
                $scopeQuery(RebalanceLeave::class, 'approved_by')->where('status', $st)->count() +
                $scopeQuery(RebalanceHierarchy::class, 'approve_by')->where('status', $st)->count() +
                $scopeQuery(PermissionApproval::class, 'approved_id')->where('status', $st)->count() +
                $scopeQuery(OvertimeApproval::class, 'approver_id')->where('status', $st)->count() +
                $scopeQuery(QuizApproval::class, 'approver_id')->where('status', $st)->count();
        }

        // 3. Fetch ONLY the requested status records
        $leaves = $scopeQuery(LeaveApproval::class, 'approver_user_id', [
            'leaveRequest.userLeaveRequest:id,name,position_name,office',
            'leaveRequest.leaveType:id,name,days',
            'leaveRequest.approvals.approver:id,name,position_name',
            'approver:id,name,position_name',
        ])->where('status', $status)->latest('created_at')->get()
            ->map(function ($item) {
                $item->dataType = 'leave';
                return $item;
            });

        $rebalances = $scopeQuery(RebalanceLeaveApprovers::class, 'approver_id', [
            'rebalanceLeaveRequest.rebalanceRequest',
            'approverId',
        ])->where('status', $status)->latest('created_at')->get()
            ->map(function ($item) {
                $item->dataType = 'rebalance';
                return $item;
            });

        // $rebalanceses = RebalanceLeaveApprovers::all();

        // dd($rebalances);

        $hierarchies = $scopeQuery(RebalanceHierarchy::class, 'approve_by', [
            'rebalanceRequest',
            'rebalanceApprove',
            'hierarchy',
        ])->where('status', $status)->latest('created_at')->get()
            ->map(function ($item) {
                $item->dataType = 'hierarchy';
                return $item;
            });

        $permissions = $scopeQuery(PermissionApproval::class, 'approved_id', [
            'permissionRequest.userPermissionRequest',
            'permissionRequest.userApprovals',
            'approvedId',
        ])->where('status', $status)->latest('created_at')->get()
            ->map(function ($item) {
                $item->dataType = 'permission';
                return $item;
            });

        $overtimes = $scopeQuery(OvertimeApproval::class, 'approver_id', [
            'overtimeRequest.overtimeEmployee',
            'overtimeRequest.userCreateRequest',
            'approverId',
        ])->where('status', $status)->latest('created_at')->get()
            ->unique(fn($item) => $item->overtime_id . '-' . $item->approver_id)
            ->values()
            ->map(function ($item) {
                $item->dataType = 'overtime';
                return $item;
            });
        
        $quiz = $scopeQuery(QuizApproval::class, 'approver_id', [
            'quizRequestId.QuizDetails',
            'quizRequestId.RequestorUser:id,position_name',
            'userIdDetails',
        ])->where('status', $status)->latest('created_at')->get()
            ->map(function ($item) {
                $item->dataType = 'quizRequest';
                return $item;
            });
        // dd($quiz);
        // 4. Combine and sort all types together by created_at DESC
        $merged = collect()
            ->concat($leaves)
            ->concat($rebalances)
            ->concat($hierarchies)
            ->concat($permissions)
            ->concat($overtimes)
            ->concat($quiz)
            ->sortByDesc(function ($item) {
                // Pick created_at from request or approval entry
                return $item->created_at?->timestamp ?? 0;
            })
            ->values();

        // 5. Build Laravel LengthAwarePaginator
        $totalItems = $merged->count();
        $slice = $merged->slice(($page - 1) * $perPage, $perPage)->values();

        $paginated = new LengthAwarePaginator(
            $slice,
            $totalItems,
            $perPage,
            $page,
            ['path' => $request->url(), 'query' => $request->query()]
        );

        return Inertia::render('MainMenu/Leave/LeaveApproval', [
            'approvals' => $paginated,
            'counts' => $counts,
            'filters' => [
                'status' => $status,
            ],
        ]);
    }

    public function approveUpdate(Request $request, $id, NotificationService $notificationService)
    {
        //Mencari User yang terlogin
        $user = Auth::user();
        
        // Mencari approval yang perlu di proses
        $leaveApproval = LeaveApproval::where('id', $id)->with('approver')->firstOrFail();
        // Mencari request yang sedang di proses
        $leaveRequest = LeaveRequest::where('id', $leaveApproval['leave_request_id'])->firstOrFail();
        // Mencari semua approval yang ada di request (umumnya 3 approval)
        $allLeaveApproval = LeaveApproval::where('leave_request_id', $leaveRequest['id'])->with('approver')->get();

        $requestorUser = User::where('id', $leaveRequest->user_id)->first();
        
        // Mengecek apakah yang approve direksi atau bukan
        if (Str::lower($leaveApproval['approver']['hierarchy']) == 'direksi') {

            //Mencari kolom sesama direksi yang perlu di approve
            $directionApproval = $allLeaveApproval->where('approver_user_id', $leaveApproval->approver_user_id);

            //Catat ke database siapa yang approve dan update status menjadi approve dan complete
            foreach ($directionApproval as $key => $value) {
                $value->update([
                    'approver_user_id' => $user->id,
                    'status' => 'approved'
                ]);
            }
            
            $leaveRequest->update([
                'status' => 'approved',
                'current_approval_stage' => 'completed'
            ]);

            $notificationService->sendApprovalNotification($user, $leaveRequest->user_id);
        } else {
            if ($leaveApproval['step_order'] == 3) {
                $leaveRequest->update([
                    'status' => 'approved',
                    'current_approval_stage' => 'completed'
                ]);
                $leaveApproval->update([
                    'status' => 'approved',
                ]);

                $notificationService->sendApprovalNotification($user, $leaveRequest->user_id);

            } else if ($leaveApproval['step_order'] == 2) {
                $approverUser = User::where('id', $allLeaveApproval[2]->approver_user_id)->first();

                $leaveRequest->update([
                    'status' => 'pending',
                    'current_approval_stage' => Str::lower($allLeaveApproval[2]['approver']['hierarchy'])
                ]);
                $allLeaveApproval[2]->update([
                    'status' => 'pending'
                ]);
                $leaveApproval->update([
                    'status' => 'approved',
                ]);
                
                $notificationService->sendLeaveRequestNotification($approverUser, $leaveRequest, $requestorUser);
            } else if ($leaveApproval['step_order'] == 1) {
                $approverUser = User::where('id', $allLeaveApproval[1]->approver_user_id)->first();
                // dd($leaveRequest, $leaveRequest->user_id, $allLeaveApproval[1], $approverUser);
                $leaveRequest->update([
                    'status' => 'pending',
                    'current_approval_stage' => Str::lower($allLeaveApproval[1]['approver']['hierarchy'])
                ]);
                $allLeaveApproval[1]->update([
                    'status' => 'pending'
                ]);
                $leaveApproval->update([
                    'status' => 'approved',
                ]);


                $notificationService->sendLeaveRequestNotification($approverUser, $leaveRequest, $requestorUser);
            }
        }

        return back()->with('Cuti berhasil di approve.');
    }
    public function rejectUpdate(Request $request, $id, NotificationService $notificationService)
    {
        // dd($request, $id);
        $leaveApproval = LeaveApproval::where('id', $id)->with('approver')->firstOrFail();
        $leaveRequest = LeaveRequest::where('id', $leaveApproval['leave_request_id'])->firstOrFail();
        $allLeaveApproval = LeaveApproval::where('leave_request_id', $leaveRequest['id'])->with('approver')->get();
        // dd($leaveApproval['approver']['hierarchy'], $leaveRequest, $allLeaveApproval);
        // dd(Str::lower($leaveApproval['approver']['hierarchy']) == 'direksi');
        // dd($allLeaveApproval[1]['approver']['hierarchy']);
        $user = Auth::user();

        if (Str::lower($leaveApproval['approver']['hierarchy']) == 'direksi') {
            $allLeaveApproval[2]->update([
                'status' => 'rejected'
            ]);
            $leaveRequest->update([
                'status' => 'rejected',
                'current_approval_stage' => Str::lower($leaveApproval['approver']['hierarchy'])
            ]);
        } else {
            if ($leaveApproval['step_order'] == 3) {
                $leaveRequest->update([
                    'status' => 'rejected',
                    'current_approval_stage' => Str::lower($leaveApproval['approver']['hierarchy'])
                ]);
                $leaveApproval->update([
                    'status' => 'rejected',
                ]);
            } else if ($leaveApproval['step_order'] == 2) {
                $leaveRequest->update([
                    'status' => 'rejected',
                    'current_approval_stage' => Str::lower($leaveApproval['approver']['hierarchy'])
                ]);
                $allLeaveApproval[1]->update([
                    'status' => 'rejected'
                ]);
                $leaveApproval->update([
                    'status' => 'rejected',
                ]);
            } else if ($leaveApproval['step_order'] == 1) {
                $leaveRequest->update([
                    'status' => 'rejected',
                    'current_approval_stage' => Str::lower($leaveApproval['approver']['hierarchy'])
                ]);
                $allLeaveApproval[1]->update([
                    'status' => 'rejected'
                ]);
                $leaveApproval->update([
                    'status' => 'rejected',
                ]);
            }
        }

        $notificationService->sendRejectNotification($user, $leaveRequest->user_id);

        return back()->with('Cuti berhasil di approve.');
    }


    public function leaveHistory(Request $request)
    {
        $filters = $request->validate([
            'status' => [
                'nullable',
                Rule::in(['all', 'pending', 'approved', 'rejected']),
            ],
        ]);

        $status = $filters['status'] ?? 'all';
        $userId = $request->user()->id;

        // Helper closure to apply user restriction and optional status filter
        $applyFilters = function ($query, string $userColumn) use ($userId, $status) {
            return $query->where($userColumn, $userId)
                ->when($status !== 'all', fn($q) => $q->where('status', $status));
        };

        // 1. Build Subqueries with Applied Filters
        $leaveQuery = $applyFilters(
            DB::table('leave_requests')->select('id', 'user_id', 'status', 'created_at', DB::raw("'leave' as type")),
            'user_id'
        );

        $overtimeQuery = $applyFilters(
            DB::table('overtimes')->select('id', 'created_by as user_id', 'status', 'created_at', DB::raw("'overtime' as type")),
            'created_by'
        );

        $rebalanceQuery = $applyFilters(
            DB::table('rebalance_leaves')->select('id', 'request_by as user_id', 'status', 'created_at', DB::raw("'rebalance' as type")),
            'request_by'
        );

        $permissionQuery = $applyFilters(
            DB::table('permission_requests')->select('id', 'request_by as user_id', 'status', 'created_at', DB::raw("'permission' as type")),
            'request_by'
        );

        // 2. Union, Paginate, and Append Query Strings for Inertia Pagination
        $history = $leaveQuery
            ->union($overtimeQuery)
            ->union($rebalanceQuery)
            ->union($permissionQuery)
            ->orderByDesc('created_at')
            ->paginate(10)
            ->withQueryString();

        // 3. Batch Eager Loading (Avoids N+1 queries from doing ->find() inside a loop)
        $groupedIds = $history->getCollection()->groupBy('type')->map(fn($items) => $items->pluck('id'));

        $modelsByType = [
            'leave' => isset($groupedIds['leave'])
                ? LeaveRequest::with(['leaveType:id,name', 'approvals.approver:id,name', 'userLeaveRequest'])
                    ->whereIn('id', $groupedIds['leave'])->get()->keyBy('id')
                : collect(),
            'overtime' => isset($groupedIds['overtime'])
                ? Overtime::with(['overtimeEmployee', 'userCreateRequest'])
                    ->whereIn('id', $groupedIds['overtime'])->get()->keyBy('id')
                : collect(),
            'rebalance' => isset($groupedIds['rebalance'])
                ? RebalanceLeave::with(['rebalanceRequest', 'rebalanceApprove'])
                    ->whereIn('id', $groupedIds['rebalance'])->get()->keyBy('id')
                : collect(),
            'permission' => isset($groupedIds['permission'])
                ? PermissionRequest::with(['userPermissionRequest', 'userApprovals'])
                    ->whereIn('id', $groupedIds['permission'])->get()->keyBy('id')
                : collect(),
        ];

        $history->setCollection(
            $history->getCollection()->map(function ($item) use ($modelsByType) {
                $model = $modelsByType[$item->type]->get($item->id);
                if ($model) {
                    $model->requestType = $item->type;
                }
                return $model;
            })->filter()->values()
        );

        // 4. Counts Across All 4 Combined Tables
        $allTypesUnion = DB::table('leave_requests')->select('status')->where('user_id', $userId)
            ->unionAll(DB::table('overtimes')->select('status')->where('created_by', $userId))
            ->unionAll(DB::table('rebalance_leaves')->select('status')->where('request_by', $userId))
            ->unionAll(DB::table('permission_requests')->select('status')->where('request_by', $userId));

        $rawCounts = DB::query()->fromSub($allTypesUnion, 'combined')
            ->select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status');

        return Inertia::render('MainMenu/Leave/LeaveHistory', [
            'history' => $history,
            'filters' => ['status' => $status],
            'counts' => [
                'all' => (int) $rawCounts->sum(),
                'pending' => (int) ($rawCounts['pending'] ?? 0),
                'approved' => (int) ($rawCounts['approved'] ?? 0),
                'rejected' => (int) ($rawCounts['rejected'] ?? 0),
            ],
        ]);
    }

    
}

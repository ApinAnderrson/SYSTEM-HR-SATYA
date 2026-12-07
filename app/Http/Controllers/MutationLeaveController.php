<?php

namespace App\Http\Controllers;

use App\Models\EmployeeApprovalHierarchy;
use App\Models\EmployeeHierarchy;
use App\Models\RebalanceHierarchy;
use App\Models\RebalanceLeave;
use App\Models\RebalanceLeaveApprovers;
use App\Models\User;
use App\Notifications\NotificationApprove;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class MutationLeaveController extends Controller
{
    public function index(Request $request)
    {
        $employees = User::where('is_active', 1)
            ->orderBy('nik')
            ->get();

        $employeesHierarchy = EmployeeHierarchy::all();

        return Inertia::render('MainMenu/Leave/MutationLeave', [
            'employees' => $employees,
            'employeeHierarchy' => $employeesHierarchy,
        ]);
    }

    /**
     * Resolve active approvers based on user hierarchy.
     */
    private function resolveApprovers(User $user, int $limit = 2)
    {
        $stage = strtolower(trim((string) $user->hierarchy));

        $hierarchy = EmployeeApprovalHierarchy::where('requester_position_name', $user->position_name)
            ->where('requester_office', $user->office)
            ->first();

        if ($hierarchy === null) {
            throw ValidationException::withMessages([
                'approval' => 'Jalur persetujuan karyawan belum diatur.',
            ]);
        }

        $candidates = match ($stage) {
            'admin', 'staff', 'individu' => [
                ['id' => $hierarchy->kabag_user_id, 'stage' => 'kabag'],
                ['id' => $hierarchy->manager_user_id, 'stage' => 'manajer'],
                ['id' => $hierarchy->director_1_user_id, 'stage' => 'direksi'],
                ['id' => $hierarchy->director_2_user_id, 'stage' => 'direksi'],
            ],
            'kepala bagian', 'kabag' => [
                ['id' => $hierarchy->manager_user_id, 'stage' => 'manajer'],
                ['id' => $hierarchy->director_1_user_id, 'stage' => 'direksi'],
                ['id' => $hierarchy->director_2_user_id, 'stage' => 'direksi'],
            ],
            'manajer', 'manager' => [
                ['id' => $hierarchy->director_1_user_id, 'stage' => 'direksi'],
                ['id' => $hierarchy->director_2_user_id, 'stage' => 'direksi'],
            ],
            default => throw ValidationException::withMessages([
                'approval' => 'Hierarki karyawan tidak dikenali.',
            ]),
        };

        $approvers = collect($candidates)
            ->filter(fn ($candidate) => is_array($candidate)
                && filled($candidate['id'] ?? null)
                && (string) $candidate['id'] !== (string) $user->id)
            ->unique(fn ($candidate) => (string) $candidate['id'])
            ->filter(fn ($candidate) => User::where('id', $candidate['id'])
                ->where('is_active', true)
                ->exists())
            ->take($limit)
            ->values();

        if ($approvers->count() < $limit) {
            throw ValidationException::withMessages([
                'approval' => "Diperlukan setidaknya {$limit} approval aktif.",
            ]);
        }

        return $approvers;
    }

    /**
     * Format target label for email notifications.
     */
    private function formatTargetLabel(RebalanceLeave $rebalance): string
    {
        if ($rebalance->hierarchy === 'all' && $rebalance->adjustment_user === 'all') {
            return 'Semua karyawan di semua divisi';
        }

        if ($rebalance->adjustment_user === 'all') {
            return 'Semua ' . $rebalance->hierarchy;
        }

        $targetUser = User::find($rebalance->adjustment_user);

        return $targetUser ? Str::ucwords($targetUser->name) : 'Karyawan';
    }

    /**
     * Advance multi-step approval in RebalanceLeaveApprovers.
     * Executes $onFinalApproved only after the final approver approves.
     */
    private function processRebalanceStep(
        int $rebalanceId,
        NotificationService $notificationService,
        string $approvalSubject,
        callable $onFinalApproved
    ) {
        $user = Auth::user();

        return DB::transaction(function () use ($rebalanceId, $user, $notificationService, $approvalSubject, $onFinalApproved) {
            $rebalance = RebalanceLeave::findOrFail($rebalanceId);

            // Find the current approver's active pending step
            $currentStep = RebalanceLeaveApprovers::where('rebalance_leave_id', $rebalance->id)
                ->where('approver_id', $user->id)
                ->where('status', 'pending')
                ->orderBy('step_order')
                ->firstOrFail();

            $currentStep->update([
                'status' => 'approved',
            ]);

            // Check if there is a next approver waiting
            $nextStep = RebalanceLeaveApprovers::where('rebalance_leave_id', $rebalance->id)
                ->where('step_order', '>', $currentStep->step_order)
                ->where('status', 'waiting')
                ->orderBy('step_order')
                ->first();

            if ($nextStep) {
                $nextStep->update([
                    'status' => 'pending',
                ]);

                $nextApproverUser = User::find($nextStep->approver_id);
                $requesterUser = User::find($rebalance->request_by);

                if ($nextApproverUser) {
                    $formattedAmount = $rebalance->type === 'penyesuaian' && !Str::contains((string) $rebalance->amount, '-')
                        ? '+' . $rebalance->amount
                        : $rebalance->amount;

                    $notificationService->sendMutationNotification(
                        $nextApproverUser,
                        $formattedAmount,
                        $requesterUser?->name ?? 'Sistem',
                        Str::title($rebalance->type),
                        $this->formatTargetLabel($rebalance)
                    );
                }

                return 'Berhasil menyetujui tahap ' . $currentStep->step_order . ', diteruskan ke approver berikutnya.';
            }

            // All approvers have approved -> execute balance mutation & finalize
            // dd($rebalance, 'hi');
            $onFinalApproved($rebalance);


            $rebalance->update([
                'status' => 'approved',
            ]);

            $notificationService->sendApprovalNotification(
                $user,
                $rebalance->request_by,
                $approvalSubject
            );

            return 'Berhasil menyetujui dan memperbarui cuti karyawan.';
        });
    }

    /**
     * Reject the current approver's step and mark the parent RebalanceLeave as rejected.
     */
    private function processRebalanceReject(
        int $rebalanceId,
        NotificationService $notificationService,
        string $rejectSubject,
        bool $useMailNotification = false
    ) {
        $user = Auth::user();

        DB::transaction(function () use ($rebalanceId, $user, $notificationService, $rejectSubject, $useMailNotification) {
            $rebalance = RebalanceLeave::findOrFail($rebalanceId);

            $currentStep = RebalanceLeaveApprovers::where('rebalance_leave_id', $rebalance->id)
                ->where('approver_id', $user->id)
                ->where('status', 'pending')
                ->orderBy('step_order')
                ->firstOrFail();

            $currentStep->update([
                'status' => 'rejected',
            ]);

            // Cancel any subsequent waiting steps
            RebalanceLeaveApprovers::where('rebalance_leave_id', $rebalance->id)
                ->where('step_order', '>', $currentStep->step_order)
                ->where('status', 'waiting')
                ->update(['status' => 'cancelled']);

            $rebalance->update([
                'status' => 'rejected',
            ]);

            if ($useMailNotification) {
                $requestorUser = User::find($rebalance->request_by);
                if ($requestorUser) {
                    $requestorUser->notify(new NotificationApprove(
                        approverName: $user->name,
                        approverPosition: $user->position_name,
                        employeeName: $requestorUser->name,
                        type: 'penyesuaian cuti',
                    ));
                }
            } else {
                $notificationService->sendRejectNotification(
                    $user,
                    $rebalance->request_by,
                    $rejectSubject
                );
            }
        });
    }

    public function applyLeaveBalance(Request $request, NotificationService $notificationService)
    {
        $request->validate([
            'type' => 'string|required',
            'amount' => 'integer|required',
            'reason' => '',
            'hierarchy' => 'required',
            'adjustment_user' => 'required',
        ]);

        $user = Auth::user();
        $approvers = $this->resolveApprovers($user, 2);
        $firstApproval = $approvers->first();
        $firstApproverUser = User::find($firstApproval['id']);

        $rebalance = RebalanceLeave::create([
            'type' => $request->type,
            'amount' => $request->amount,
            'request_by' => $user->id,
            'reason' => $request->reason,
            'hierarchy' => $request->hierarchy,
            'adjustment_user' => $request->adjustment_user === 'all' ? 'all' : $request->adjustment_user['id'],
        ]);

        foreach ($approvers->toArray() as $key => $approver) {
            RebalanceLeaveApprovers::create([
                'rebalance_leave_id' => $rebalance->id,
                'approver_id' => $approver['id'],
                'step_order' => $key + 1,
                'status' => $key === 0 ? 'pending' : 'waiting',
            ]);
        }

        $notificationService->sendMutationNotification(
            $firstApproverUser,
            $request->amount,
            $user->name,
            Str::title($request->type),
            $request->adjustment_user === 'all' ? 'Semua ' . $request->hierarchy : Str::ucwords($request->adjustment_user['name'])
        );

        return back()->with('message', 'Berhasil mengajukan penyesuaian cuti karyawan');
    }

    public function approveReset(Request $request, $id, NotificationService $notificationService)
    {
        $rebalance = RebalanceLeave::findOrFail($id);

        $message = $this->processRebalanceStep(
            $rebalance->id,
            $notificationService,
            'Reset Cuti ' . $rebalance->hierarchy,
            function (RebalanceLeave $rebalance) {
                User::where('is_active', 1)
                    ->where('hierarchy', $rebalance->hierarchy)
                    ->update([
                        'remaining_annual_leave' => $rebalance->amount,
                    ]);
            }
        );

        return back()->with('message', $message);
    }

    public function rejectReset(Request $request, $id, NotificationService $notificationService)
    {
        $this->processRebalanceReject(
            (int) $id,
            $notificationService,
            'Reset Cuti',
            useMailNotification: true
        );

        return back()->with('message', 'Berhasil menolak reset cuti karyawan');
    }

    public function approveChangeEmployeeLeave(Request $request, $id, NotificationService $notificationService)
    {
        
        $rebalance = RebalanceLeave::with('adjustmentUserData')->findOrFail($id);
        $employeeName = Str::ucwords($rebalance->adjustmentUserData?->name ?? 'Karyawan');
        // dd($id);

        $message = $this->processRebalanceStep(
            $rebalance->id,
            $notificationService,
            'Penyesuaian Cuti ' . $employeeName,
            function (RebalanceLeave $rebalance) {
                $employee = User::where('is_active', 1)
                    ->where('id', $rebalance->adjustment_user)
                    ->firstOrFail();

                $employee->update([
                    'remaining_annual_leave' => $rebalance->amount,
                ]);
            }
        );

        return back()->with('message', $message);
    }

    public function rejectChangeEmployeeLeave(Request $request, $id, NotificationService $notificationService)
    {
        $rebalance = RebalanceLeave::with('adjustmentUserData')->findOrFail($id);
        $employeeName = Str::ucwords($rebalance->adjustmentUserData?->name ?? 'Karyawan');

        $this->processRebalanceReject(
            $rebalance->id,
            $notificationService,
            'Penyesuaian Cuti ' . $employeeName,
            useMailNotification: false
        );

        return back()->with('message', 'Berhasil menolak penyesuaian cuti karyawan');
    }

    public function rejectAdjustment(Request $request, $id, NotificationService $notificationService)
    {
        $this->processRebalanceReject(
            (int) $id,
            $notificationService,
            'Penyesuaian Cuti',
            useMailNotification: true
        );

        return back()->with('message', 'Berhasil menolak penyesuaian cuti karyawan');
    }

    public function applyChangeTotalHierarchy(Request $request, $id)
    {
        $request->validate([
            'type' => 'string|required',
            'amount' => 'integer|required',
            'reason' => '',
            'hierarchy' => 'required',
        ]);

        $user = Auth::user();
        $approvers = $this->resolveApprovers($user, 1);
        $firstApproval = $approvers->first();

        $annualLeaveBefore = EmployeeHierarchy::findOrFail($id);

        RebalanceHierarchy::create([
            'hierarchy_id' => $id,
            'requestor_id' => $user->id,
            'approve_by' => $firstApproval['id'],
            'amount_before' => $annualLeaveBefore->annual_leave_entitlement,
            'amount_after' => $request->amount,
            'status' => 'pending',
            'reason' => $request->reason ?? '',
        ]);

        return back()->with('message', 'Berhasil mengajukan perubahan total cuti hierarki');
    }

    public function approveChangeTotalHierarchy(Request $request, $id, NotificationService $notificationService)
    {
        $user = Auth::user();
        $rebalance = RebalanceHierarchy::findOrFail($id);
        $updateHierarchy = EmployeeHierarchy::findOrFail($rebalance->hierarchy_id);

        $updateHierarchy->update([
            'annual_leave_entitlement' => $rebalance->amount_after,
        ]);

        $rebalance->update([
            'status' => 'approved',
        ]);

        $notificationService->sendApprovalNotification(
            $user,
            $rebalance->requestor_id,
            'Perubahan Total Cuti ' . $updateHierarchy->hierarchy_name
        );

        return back()->with('message', 'Berhasil menyetujui perubahan total cuti hierarki');
    }

    public function rejectChangeTotalHierarchy(Request $request, $id)
    {
        $user = Auth::user();
        $balance = RebalanceHierarchy::findOrFail($id);

        $balance->update([
            'status' => 'rejected',
        ]);

        $requestorUser = User::find($balance->requestor_id);
        if ($requestorUser) {
            $requestorUser->notify(new NotificationApprove(
                approverName: $user->name,
                approverPosition: $user->position_name,
                employeeName: $requestorUser->name,
                type: 'penyesuaian cuti',
            ));
        }

        return back()->with('message', 'Berhasil menolak perubahan total cuti hierarki');
    }

    public function applyAllEmployeeLeave(Request $request, NotificationService $notificationService)
    {
        $request->validate([
            'amount' => 'required|integer',
            'reason' => '',
        ]);

        $user = Auth::user();
        $approvers = $this->resolveApprovers($user, 2);
        $firstApproval = $approvers->first();
        $approverUser = User::find($firstApproval['id']);

        $rebalance = RebalanceLeave::create([
            'type' => 'penyesuaian',
            'amount' => $request->amount,
            'request_by' => $user->id,
            'reason' => $request->reason,
            'hierarchy' => 'all',
            'adjustment_user' => 'all',
        ]);

        foreach ($approvers->toArray() as $key => $approver) {
            RebalanceLeaveApprovers::create([
                'rebalance_leave_id' => $rebalance->id,
                'approver_id' => $approver['id'],
                'step_order' => $key + 1,
                'status' => $key === 0 ? 'pending' : 'waiting',
            ]);
        }

        $notificationService->sendMutationNotification(
            $approverUser,
            Str::contains((string) $request->amount, '-') ? $request->amount : '+' . $request->amount,
            $user->name,
            Str::title('penyesuaian'),
            'Semua karyawan di semua divisi'
        );

        return back()->with('message', 'Berhasil mengajukan penyesuaian cuti semua karyawan');
    }

    public function approveAllEmployeeLeave(Request $request, $id, NotificationService $notificationService)
    {
        
        $rebalance = RebalanceLeave::findOrFail($id);

        $message = $this->processRebalanceStep(
            $rebalance->id,
            $notificationService,
            'penambahan / pengurangan cuti semua karyawan',
            function (RebalanceLeave $rebalance) {
                User::where('is_active', 1)->increment('remaining_annual_leave', (int) $rebalance->amount);
            }
        );

        return back()->with('message', $message);
    }

    public function rejectAllEmployeeLeave(Request $request, $id, NotificationService $notificationService)
    {
        $this->processRebalanceReject(
            (int) $id,
            $notificationService,
            'penambahan / pengurangan cuti semua karyawan',
            useMailNotification: false
        );

        return back()->with('message', 'Berhasil menolak penyesuaian cuti karyawan');
    }
}
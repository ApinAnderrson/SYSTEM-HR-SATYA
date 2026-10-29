<?php

namespace App\Services;

use App\Models\User;
use App\Models\LeaveRequest;
use App\Notifications\NotificationApprove;
use App\Notifications\NotificationPermissionRequest;
use App\Notifications\NotificationReject;
use App\Notifications\NotificationPendingApproval;
use App\Notifications\LeaveRequest as LeaveRequestNotification;
use App\Notifications\NotificationMutationAdjustment;

class NotificationService
{
    public function sendApprovalNotification($approver, $request_by, string $type = 'cuti'): void
    {
        $requestor = User::where('id', $request_by)->first();
        if ($requestor) {
                $requestor->notify(new NotificationApprove(
                    approverName: $approver->name,
                    approverPosition: $approver->position_name,
                    employeeName: $requestor->name,
                    type: $type,
                ));
            }
            
    }
    public function sendRejectNotification($rejector, $request_by, string $type = 'cuti'): void
    {
        $requestor = User::where('id', $request_by)->first();
        if ($requestor) {
                $requestor->notify(new NotificationReject(
                    rejectorName: $rejector->name,
                    rejectorPosition: $rejector->position_name,
                    employeeName: $requestor->name,
                    type: $type,
                ));
            }
    }

    public function sendLeaveRequestNotification($approverUser, $data, $requestor){
        if ($approverUser) {
            $approverUser->notify(new LeaveRequestNotification(
                applicantName: $requestor->name,
                leaveType: 'Cuti Tahunan', // Pass actual leave type name if available
                totalDays: $data['total_days'],
                startDate: $data['start_date'],
                returnDate: $data['return_to_work_date'],
                approvalUrl: 'http://192.176.111.16/persetujuan-cuti'
            ));
        }
    }

    public function sendPermissionNotification($approver, $data, $requestor){
        if ($approver) {
            $approver->notify(new NotificationPermissionRequest(
                permissionEmployeeName: $requestor,
                startDate: $data['permission_date_from'],
                endDate: $data['permission_date_to'],
                startTime: $data['permission_time_from'],
                endTime: $data['permission_time_to'],
                purpose: $data['purpose_of_permission'], // double-check spelling of permission
                approvalUrl: 'http://192.176.111.16/persetujuan-cuti',
            ));
        }
    }
    public function sendMutationNotification($approver, $amount, $requestor, $adjustmentType, $targetOfChange){
        if ($approver) {
            $approver->notify(new NotificationMutationAdjustment(
                requestor: $requestor,
                adjustmentType: $adjustmentType,
                amount: $amount,
                targetOfChange: $targetOfChange,
                approvalUrl: 'http://192.176.111.16/persetujuan-cuti'
            ));
        }
    }
}
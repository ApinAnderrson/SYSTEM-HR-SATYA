<?php

namespace App\Services;

use App\Models\User;
use App\Models\LeaveRequest;
use App\Notifications\NominativeUpdateNotification;
use App\Notifications\NotificationApprove;
use App\Notifications\NotificationPermissionRequest;
use App\Notifications\NotificationQuizRequest;
use App\Notifications\NotificationReject;
use App\Notifications\NotificationPendingApproval;
use App\Notifications\LeaveRequest as LeaveRequestNotification;
use App\Notifications\NotificationH3HolidayReminder;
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
    
    public function sendQuizRequestNotification($username, $quizTitle, $approver){
        // $approver = User::where('is_active', 1)->where('position_name', 'Kepatuhan')->first();
        if ($approver) {
            $approver->notify(new NotificationQuizRequest(
                username: $username,
                quizTitle: $quizTitle,
                approver: $approver->name,
                approvalUrl: 'http://192.176.111.16/persetujuan-cuti'
            ));
        }
    }
    public function sendQuizApprovalNotification($approver, $request_by, $firstApproverId, string $type = 'partisipasi quiz'): void
    {
        $firstApprover = User::where('id', $firstApproverId)->first();
        if ($firstApprover) {
                $firstApprover->notify(new NotificationApprove(
                    approverName: $approver->name,
                    approverPosition: $approver->position_name,
                    employeeName: $request_by,
                    type: $type,
                ));
            }
    }
    public function sendH3HolidayNotification($recipientId, $holiday): void
    {
        $recipientUser = User::where('id', $recipientId)->first();
        if ($recipientUser) {
                $recipientUser->notify(new NotificationH3HolidayReminder(
                    recipientName: $recipientUser->name,
                    holidayTitle: $holiday->title,
                    holidayCategory: $holiday->category,
                    holidayDate: $holiday->date,
                    description: $holiday->description, 
                ));
            }
    }

    // app/Services/NotificationService.php
    public function sendNominativeUpdateNotification($user, $targetDate)
    {
        if($user) {
            $user->notify(new NominativeUpdateNotification($targetDate));
        }
    }
}
<?php

namespace App\Http\Controllers;

use App\Models\LeaveApproval;
use App\Models\LeaveRequest;
use App\Models\Nominative;
use App\Models\Overtime;
use App\Models\OvertimeApproval;
use App\Models\PermissionApproval;
use App\Models\PermissionRequest;
use Endroid\QrCode\Builder\Builder;
use Endroid\QrCode\Writer\SvgWriter;
use Spatie\LaravelPdf\Facades\Pdf;

class GeneratePDFController extends Controller
{
    public function PermissionPDF($id){
        $permissionRequest = PermissionRequest::where('id', $id)->first();
        $permissionApproval = PermissionApproval::
            where('permission_request_id', $id)
            ->with('approvedId:id,name,position_name,signature_link')
            ->get();

            
            $acknowledgedUrl = $permissionApproval[0]->approvedId->signature_link;
            $approvedUrl = $permissionApproval[1]->approvedId->signature_link;
            $hrdUrl = $permissionApproval[2]->approvedId->signature_link;
            $requesterUrl = $permissionRequest->userPermissionRequest->signature_link;
            // dd($hrdUrl);
            
        return Pdf::view('pdfs.PermissionLetter', [
            'permissionRequest' => $permissionRequest,
            'permissionApproval' => $permissionApproval,
            'qrCodeAcknowledged' => $this->signatureUrl($acknowledgedUrl),
            'qrCodeApproved' => $this->signatureUrl($approvedUrl),
            'qrCodeHRD' => $this->signatureUrl($hrdUrl),
            'qrCodeRequester' => $this->signatureUrl($requesterUrl),
        ])
            ->format('a4')
            ->name('permission-request-' . $permissionRequest->id . '.pdf');
    }
    public function OvertimePDF($id){
        $overtimeRequest = Overtime::where('id', $id)->first();
        $overtimeApproval = OvertimeApproval::
            where('overtime_id', $id)
            ->with('approverId:id,name,position_name,signature_link')
            ->get();

            
            $assignerUrl = $overtimeApproval[0]->approverId->signature_link;
            $officerUrl = $overtimeApproval[1]->approverId->signature_link;
            $acknowledgedUrl = $overtimeApproval[2]->approverId->signature_link;
            $approvedUrl = $overtimeApproval[3]->approverId->signature_link;
            // dd($assignerUrl, $officerUrl, $acknowledgedUrl, $approvedUrl);
            
        return Pdf::view('pdfs.OvertimeLetter', [
            'overtimeRequest' => $overtimeRequest,
            'overtimeApprovals' => $overtimeApproval,
            'qrCodeAcknowledged' => $this->signatureUrl($acknowledgedUrl),
            'qrCodeApproved' => $this->signatureUrl($approvedUrl),
            'qrCodeAssigner' => $this->signatureUrl($assignerUrl),
            'qrCodeOfficer' => $this->signatureUrl($officerUrl),
        ])
            ->format('a4')
            ->name('permission-request-' . $overtimeRequest->id . '.pdf');
    }
    public function LeavePDF($id){
        $leaveRequest = LeaveRequest::where('id', $id)
            ->with('userLeaveRequest')
            ->with('substitute')
            ->with('leaveType')
            ->first();
        $leaveApproval = LeaveApproval::
            where('leave_request_id', $id)
            ->with('approver:id,name,position_name,signature_link')
            ->get();

            // dd($leaveApproval[0]->approver);
            
            $requesterUrl = $leaveRequest->userLeaveRequest->signature_link;
            $recommendUrl = $leaveApproval[0]->approver->signature_link;
            $acknowledgedUrl = $leaveApproval[1]->approver->signature_link;
            $approvedUrl = $leaveApproval[2]->approver->signature_link;
            // dd($recommendUrl, $acknowledgedUrl, $approvedUrl);
            
        return Pdf::view('pdfs.LeaveLetter', [
            'leaveRequest' => $leaveRequest,
            'leaveApprovals' => $leaveApproval,
            'qrCodeRequester' => $this->signatureUrl($requesterUrl),
            'qrCodeRecommend' => $this->signatureUrl($recommendUrl),
            'qrCodeAcknowledged' => $this->signatureUrl($acknowledgedUrl),
            'qrCodeApproved' => $this->signatureUrl($approvedUrl),
        ])
            ->format('a4')
            ->name('permission-request-' . '.pdf');
    }

    public function nominative($id){
        $nominative = Nominative::where('user_id', $id)->first();
        return Pdf::view('pdfs.Nominative', [
            'nominative' => $nominative,
        ])
            ->paperSize(210, 297, 'mm') // A4 size
            ->landscape()
            ->margins(10, 10, 10, 10);
    }

    function signatureUrl($url){
        if ($url) {
            $result = new Builder(
                writer: new SvgWriter(),
                data: $url,
                size: 200,
                margin: 10,
            );

            return $result->build()->getDataUri();
        }
        
        return ;
    }
}

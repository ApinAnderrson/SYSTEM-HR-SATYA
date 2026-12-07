<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class LeaveApproval extends Model
{
    use Auditable;
    
    use HasFactory;

    protected $fillable = [
        'leave_request_id',
        'approver_user_id',
        'step_order',
        'status',
    ];

    public function leaveRequest(){
        return $this->belongsTo(LeaveRequest::class, 'leave_request_id');
    }

    public function approver(){
        return $this->belongsTo(User::class, 'approver_user_id');
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class LeaveRequest extends Model
{
    use Auditable;

    use HasFactory;

    protected $table = 'leave_requests';

    protected $fillable = [
        'user_id',
        'leave_type_id',
        'total_days',
        'is_block_leave',
        'leave_details',
        'submitted_at',
        'start_date',
        'return_to_work_date',
        'substitute_user_id',
        'handover_notes',
        'status',
        'current_approval_stage',
        'rejection_note',
    ];

    public function userLeaveRequest(){
        return $this->belongsTo(User::class, 'user_id');
    }
    public function substitute(){
        return $this->belongsTo(User::class, 'substitute_user_id');
    }
    public function leaveType(){
        return $this->belongsTo(leave_types::class, 'leave_type_id');
    }

    public function approvals(){
        return $this->hasMany(LeaveApproval::class, 'leave_request_id');
    }
}

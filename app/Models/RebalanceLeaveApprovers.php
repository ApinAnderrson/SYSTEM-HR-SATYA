<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class RebalanceLeaveApprovers extends Model
{
    // protected $table = 'RebalanceLeaveApprovers';
    use Auditable;
    
    protected $fillable = [
        'rebalance_leave_id',
        'approver_id',
        'step_order',
        'status',
    ];

    public function rebalanceLeaveRequest(){
        return $this->belongsTo(RebalanceLeave::class, 'rebalance_leave_id');
    }

    public function approverId(){
        return $this->belongsTo(User::class, 'approver_id');
    }
}

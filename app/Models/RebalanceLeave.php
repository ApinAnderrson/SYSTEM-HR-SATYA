<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class RebalanceLeave extends Model
{
    use HasFactory;

    use Auditable;

    protected $fillable = [
        'type',
        'amount',
        'request_by',
        'reason',
        'status',
        'hierarchy',
        'adjustment_user',
        'approved_by',
        'approver_note',
    ];

    public function rebalanceRequest(){
        return $this->belongsTo(User::class, 'request_by');
    }

    public function rebalanceApprove(){
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function adjustmentUserData(){
        return $this->belongsTo(User::class, 'adjustment_user');
    }

}

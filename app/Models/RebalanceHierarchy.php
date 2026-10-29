<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RebalanceHierarchy extends Model
{
    use HasFactory;

    protected $fillable = [
        'hierarchy_id',
        'requestor_id',
        'approve_by',
        'amount_before',
        'amount_after',
        'status',
        'reason'
    ];

    public function rebalanceRequest()
    {
        return $this->belongsTo(User::class, 'requestor_id');
    }

    public function rebalanceApprove()
    {
        return $this->belongsTo(User::class, 'approve_by');
    }
    
    public function hierarchy()
    {
        return $this->belongsTo(EmployeeHierarchy::class, 'hierarchy_id');
    }
}

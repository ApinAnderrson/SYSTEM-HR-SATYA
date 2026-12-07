<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class OvertimeApproval extends Model
{
    use Auditable;
    
    use HasFactory;

    protected $fillable = [
        'overtime_id',
        'approver_id',
        'approver_stage',
        'status',
    ];

    public function overtimeRequest(){
        return $this->belongsTo(Overtime::class, 'overtime_id');
    }

    public function approverId(){
        return $this->belongsTo(User::class, 'approver_id');
    }
}

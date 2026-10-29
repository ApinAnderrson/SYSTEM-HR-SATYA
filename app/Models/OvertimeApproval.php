<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OvertimeApproval extends Model
{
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

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Traits\Auditable; 
use Illuminate\Database\Eloquent\Model;

class Overtime extends Model
{
    use HasFactory;
    use Auditable;

    protected $fillable = [
        'overtime_employee',
        'overtime_date',
        'start_time',
        'end_time',
        'task_description',
        'status',
        'created_by',
    ];

    public function userCreateRequest(){
        return $this->belongsTo(User::class, 'created_by');
    }

    public function overtimeEmployee(){
        return $this->belongsTo(User::class, 'overtime_employee');
    }
}

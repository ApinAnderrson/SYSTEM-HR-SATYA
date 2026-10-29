<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EmployeeApprovalHierarchy extends Model
{
    use HasFactory;

    protected $table = 'employee_approval_hierarchies';

    protected $fillable = [
        'requester_office',
        'requester_position_name',
        'kabag_user_id',
        'manager_user_id',
        'director_1_user_id',
        'director_2_user_id',
    ];
}

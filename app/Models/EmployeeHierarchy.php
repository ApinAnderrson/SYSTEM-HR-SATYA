<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class EmployeeHierarchy extends Model
{
    use Auditable;
    
    use HasFactory;

    protected $fillable = [
        'hierarchy_name',
        'annual_leave_entitlement',
    ];
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EmployeeHierarchy extends Model
{
    use HasFactory;

    protected $fillable = [
        'hierarchy_name',
        'annual_leave_entitlement',
    ];
}

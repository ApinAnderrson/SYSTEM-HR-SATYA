<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class PermissionRequest extends Model
{
    use HasFactory;

    use Auditable;

    protected $fillable = [
        'request_by',
        'permission_date_from',
        'permission_date_to',
        'permission_time_from',
        'permission_time_to',
        'purpose_of_permission',
        'address',
        'telp_num',
        'status',
        'submitted_at',
    ];

    public function userPermissionRequest(){
        return $this->belongsTo(User::class, 'request_by');
    }

    public function userApprovals(){
        return $this->hasMany(PermissionApproval::class, 'permission_request_id');
    }
}

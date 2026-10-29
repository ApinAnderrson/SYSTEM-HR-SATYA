<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PermissionApproval extends Model
{
    use HasFactory;

    protected $fillable = [
        'permission_request_id',
        'approved_id',
        'stage',
        'status',
    ];

    public function permissionRequest(){
        return $this->belongsTo(PermissionRequest::class, 'permission_request_id');
    }

    public function approvedId(){
        return $this->belongsTo(User::class, 'approved_id');
    }
}

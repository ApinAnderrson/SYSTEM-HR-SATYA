<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class CareerLog extends Model
{
    use Auditable;
    
    protected $fillable=[
        'user_id',
        'category',
        'title',
        'from_division',
        'from_position',
        'to_division',
        'to_position',
        'role',
        'reference_number',
        'notes',
        'start_date',
        'end_date',
        'created_by',
    ];

    public function userCreate(){
        return $this->belongsTo(User::class, 'created_by');
    }

    public function userCareer(){
        return $this->belongsTo(User::class, 'user_id');
    }
}

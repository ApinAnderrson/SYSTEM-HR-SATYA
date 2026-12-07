<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Traits\Auditable; 
use Illuminate\Database\Eloquent\Model;

class CalendarGroupMember extends Model
{
    use Auditable;

    use HasFactory;

    protected $fillable = [
        'user_id',
        'group_id',
        'joined_at',
    ];


    public function event()
    {
        return $this->belongsTo(
            CalendarGroupEvent::class,
            'id',
            'group_id'
        );
    }

    public function userDetails(){
        return $this->belongsTo(User::class, 'user_id');
    }
}

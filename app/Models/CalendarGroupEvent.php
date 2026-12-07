<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class CalendarGroupEvent extends Model
{
    use Auditable;

    use HasFactory;

    protected $fillable=[
        'group_name',
        'created_by',
    ];

    public function members()
    {
        return $this->hasMany(
            CalendarGroupMember::class,
            'group_id',
        );
    }
}

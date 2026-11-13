<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CalendarGroupEvent extends Model
{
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

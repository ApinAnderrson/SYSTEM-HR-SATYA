<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class Calendar extends Model
{
    use Auditable;

    use HasFactory;

    protected $fillable = [
        'title',
        'group_id',
        'category',
        'date',
        'start_time',
        'description',
        'created_by',
    ];

    public function createdUser (){
        return $this->belongsTo(User::class, 'created_by');
    }
    public function group(){
        return $this->belongsTo(CalendarGroupEvent::class, 'group_id');
    }
}

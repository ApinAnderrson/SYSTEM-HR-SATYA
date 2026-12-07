<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attendance extends Model
{
    protected $fillable = [
        'user_id',
        'date',
        'activity',
        'schedule_start',
        'schedule_end',
        'check_in',
        'check_out',
        'late_minutes',
        'early_leave_minutes',
        'effective_minutes',
        'overtime_minutes',
        'status',
        'note',
    ];

    protected $casts = [
        'date' => 'date:Y-m-d',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
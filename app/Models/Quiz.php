<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Traits\Auditable; 

class Quiz extends Model
{
    use HasFactory;

    use Auditable;

    protected $fillable=[
        'title',
        'description',
        'quiz_type',
        'quiz_time',
        'passing_score',
        'unique_position',
    ];

    public function questions(): HasMany
    {
        return $this->hasMany(QuizQuestion::class, 'quiz_id');
    }
}

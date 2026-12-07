<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class QuizQuestion extends Model
{
    use HasFactory;

    use Auditable;

    protected $fillable = [
        'quiz_id',
        'quiz_question',
        'point',
    ];
}

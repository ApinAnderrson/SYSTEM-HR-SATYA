<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class QuizQuestionOption extends Model
{
    use HasFactory;

    use Auditable;

    protected $fillable = [
        'quiz_question_id',
        'option',
        'is_true',
    ];
}

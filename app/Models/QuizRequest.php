<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class QuizRequest extends Model
{
    use HasFactory;

    use Auditable;

    protected $fillable=[
        'username',
        'user_id',
        'quiz_id',
        'status',
        'submitted_at',
        'next_exam_date',
    ];

    public function QuizDetails(){
        return $this->belongsTo(Quiz::class, 'quiz_id');
    }
    public function RequestorUser(){
        return $this->belongsTo(User::class, 'user_id');
    }
}

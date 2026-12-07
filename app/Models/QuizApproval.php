<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class QuizApproval extends Model
{
    use HasFactory;

    use Auditable;

    protected $fillable = [
        'quiz_request_id',
        'approver_id',
        'stage',
        'status',
    ];

    public function quizRequestId(){
        return $this->belongsTo(QuizRequest::class, 'quiz_request_id');
    }
    public function userIdDetails(){
        return $this->belongsTo(User::class, 'approver_id');
    }
}

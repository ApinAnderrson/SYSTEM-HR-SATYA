<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class ExamHistory extends Model
{
    use Auditable;
    
    use HasFactory;

    protected $fillable = [
        'user_id',
        'quiz_id',
        'score',
        'is_passed',
        'answer',
    ];

    public function Quiz(){
        return $this->belongsTo(Quiz::class, 'quiz_id');
    }

    public function User(){
        return $this->belongsTo(User::class, 'user_id');
    }
}

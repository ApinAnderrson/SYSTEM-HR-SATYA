<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class QuizEntry extends Model
{
    use HasFactory;
    use Auditable;

    protected $fillable = [
        'user_entry',
        'quiz_id',
    ];

    public function Quiz(){
        return $this->belongsTo(Quiz::class, 'quiz_id');
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class QuizEntry extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_entry',
        'quiz_id',
    ];

    public function Quiz(){
        return $this->belongsTo(Quiz::class, 'quiz_id');
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Calendar extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'category',
        'date',
        'start_date',
        'description',
        'created_by',
    ];

    public function createdUser (){
        return $this->belongsTo(User::class, 'created_by');
    }
}

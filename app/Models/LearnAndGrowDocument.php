<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LearnAndGrowDocument extends Model
{
    use HasFactory;

    protected $fillable=[
        'title',
        'description',
        'document_url',
        'category',
    ];
}

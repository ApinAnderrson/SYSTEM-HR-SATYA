<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class LearnAndGrowVideo extends Model
{
    use Auditable;
    
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'video_url',
        'category',
    ];
}

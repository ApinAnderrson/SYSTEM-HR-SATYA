<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    const UPDATED_AT = null;           // tabel tidak punya updated_at

    protected $guarded = [];           // semua kolom boleh diisi

    protected $casts = [
        'old_values' => 'array',       // array → JSON saat simpan, JSON → array saat dibaca
        'new_values' => 'array',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
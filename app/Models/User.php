<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Traits\Auditable; 

class User extends Authenticatable
{
    use Auditable;
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    protected $table = 'users';

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'nik',
        'is_active',
        'name',
        'religion',
        'gender',
        'office',
        'hierarchy',
        'position_name',
        'division',
        'address',
        'birth_date',
        'date_of_entry',
        'remaining_annual_leave',
        'blockleave_status',
        'password',
        'signature_link',
        'num_tlp',
        'email',
        "update_nominative",
        "update_nominative_at"
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function careerLogs(): HasMany
    {
        return $this->hasMany(CareerLog::class, 'user_id')
            ->orderByDesc('start_date')
            ->orderByDesc('id');
    }

    public function hasCompletedProfile(): bool 
    {
        $requiredFields = [
            'nik',
            'is_active',
            'name',
            'religion',
            'gender',
            'office',
            'hierarchy',
            'position_name',
            'division',
            'address',
            'birth_date',
            'date_of_entry',
            // 'remaining_annual_leave',
            // 'blockleave_status',
            'password',
            'signature_link',
            'num_tlp',
            // "update_nominative",
        ];

        foreach ($requiredFields as $field) {
            // Jika salah satu saja kosong, berarti belum lengkap
            if (empty($this->$field)) {
                return false;
            }
        }

        if($this->update_nominative === 0){
            return false;
        }
        

        return true;
    }
}

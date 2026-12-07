<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable; 

class Nominative extends Model
{
    use Auditable;
    
    protected $fillable = [
        'user_id',
        'nip',
        'full_name',
        'place_of_birth',
        'date_of_birth',
        'religion',
        'highest_education',
        'current_education',
        'university_name',
        'major',
        'position',
        'extension_number',
        'department',
        'date_joined',
        'domicile_address',
        'subdistrict',
        'district',
        'home_phone',
        'phone_number',
        'blood_type',
        'whatsapp_number',
        'email',
        'family_card_number',
        'national_id_number',
        'id_card_expiry_date',
        'gender',
        'tax_id_number',
        'mother_name',
        'father_name',
        'marital_status',
        'spouse_name',
        'number_of_children',
        'child_1_name',
        'child_1_date_of_birth',
        'child_2_name',
        'child_2_date_of_birth',
        'child_3_name',
        'child_3_date_of_birth',
    ];
}

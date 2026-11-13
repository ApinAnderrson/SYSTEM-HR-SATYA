<?php

namespace App\Http\Controllers;

use App\Models\Nominative;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class NominativeController extends Controller
{
    public function NewUpdateNominative(Request $request){
        $validatedData = $request->validate([
            'nip' => ['required', 'string'],
            'full_name' => ['required', 'string'],
            'place_of_birth' => ['required', 'string'],
            'date_of_birth' => ['required', 'date'],
            'religion' => ['nullable', 'string'],
            'highest_education' => ['nullable', 'string'],
            'current_education' => ['nullable', 'string'],
            'university_name' => ['nullable', 'string'],
            'major' => ['nullable', 'string'],
            'position' => ['required', 'string'],
            'extension_number' => ['nullable', 'string'],
            'department' => ['required', 'string'],
            'date_joined' => ['required', 'date'],
            'domicile_address' => ['required', 'string'],
            'subdistrict' => ['nullable', 'string'],
            'district' => ['nullable', 'string'],
            'home_phone' => ['nullable', 'string'],
            'phone_number' => ['required', 'string'],
            'blood_type' => ['nullable', 'string', 'max:3'],
            'whatsapp_number' => ['nullable', 'string'],
            'email' => ['required', 'email', 'unique:nominatives,email'],
            'family_card_number' => ['nullable', 'string'],
            'national_id_number' => ['required', 'string'],
            'id_card_expiry_date' => ['nullable', 'string'], // Use 'nullable', 'date' if stored as date
            'gender' => ['required', 'string'], // Adjust allowed values (e.g., Male,Female) if needed
            'tax_id_number' => ['nullable', 'string'],
            'mother_name' => ['nullable', 'string'],
            'father_name' => ['nullable', 'string'],
            'marital_status' => ['required', 'string'],
            'spouse_name' => ['nullable', 'string'],
            'number_of_children' => ['nullable', 'integer', 'min:0'],

            // Child 1 Details
            'child_1_name' => ['nullable', 'string'],
            'child_1_date_of_birth' => ['nullable', 'date'],

            // Child 2 Details
            'child_2_name' => ['nullable', 'string'],
            'child_2_date_of_birth' => ['nullable', 'date'],

            // Child 3 Details
            'child_3_name' => ['nullable', 'string'],
            'child_3_date_of_birth' => ['nullable', 'date'],
        ]);

        /** @var \App\Models\User $user */
        $user = Auth::user();

        $is_exist = Nominative::where('user_id', $user->id)->first();

        $user->update([
            'update_nominative' => 1,
        ]);

        // dd($user);

        Nominative::updateOrCreate(
            ['user_id' => $user->id],
            [
                'user_id' => $user->id,
                'nip' => $request->nip ?? $user->nik,
                'full_name' => $request->full_name ?? $request->name,
                'place_of_birth' => $request->place_of_birth ?? $request->birth_place,
                'date_of_birth' => $request->date_of_birth ?? $request->birth_date,
                'religion' => $request->religion,
                'highest_education' => $request->highest_education ?? $request->last_education,
                'current_education' => $request->current_education ?? $request->ongoing_education,
                'university_name' => $request->university_name,
                'major' => $request->major,
                'position' => $request->position ?? $request->position_name,
                'extension_number' => $request->extension_number,
                'department' => $request->department ?? $request->division,
                'date_joined' => $request->date_joined ?? $request->date_of_entry,
                'domicile_address' => $request->domicile_address ?? $request->address,
                'subdistrict' => $request->subdistrict ?? $request->domicile_kelurahan,
                'district' => $request->district ?? $request->domicile_kecamatan,
                'home_phone' => $request->home_phone,
                'phone_number' => $request->phone_number ?? $request->num_tlp,
                'blood_type' => $request->blood_type,
                'whatsapp_number' => $request->whatsapp_number,
                'email' => $request->email,
                'family_card_number' => $request->family_card_number ?? $request->no_kk,
                'national_id_number' => $request->national_id_number ?? $request->no_ktp,
                'id_card_expiry_date' => $request->id_card_expiry_date ?? $request->valid_until,
                'gender' => $request->gender,
                'tax_id_number' => $request->tax_id_number ?? $request->npwp,
                'mother_name' => $request->mother_name,
                'father_name' => $request->father_name,
                'marital_status' => $request->marital_status ?? $request->marriage_status,
                'spouse_name' => $request->spouse_name,
                'number_of_children' => $request->number_of_children ?? 0,
                'child_1_name' => $request->child_1_name,
                'child_1_date_of_birth' => $request->child_1_date_of_birth ?? $request->child_1_birth_date,
                'child_2_name' => $request->child_2_name,
                'child_2_date_of_birth' => $request->child_2_date_of_birth ?? $request->child_2_birth_date,
                'child_3_name' => $request->child_3_name,
                'child_3_date_of_birth' => $request->child_3_date_of_birth ?? $request->child_3_birth_date,
            ]
        );

        

        return redirect('/dashboard');
    }
}

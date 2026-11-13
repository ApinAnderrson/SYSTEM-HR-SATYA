<?php

namespace App\Http\Controllers;

use App\Models\CareerLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CareerLogController extends Controller
{
    public function store(Request $request){
        dd($request);
        $request->validate([
            'user_id' => 'required',
            'category' => 'required',
            'title' => 'required',
            'start_date' => 'required',
        ]);

        $user = Auth::user();

        if($request->category === 'mutation'){
            CareerLog::create([
                'user_id' => $request->user_id,
                'category' => 'mutation',
                'title' => 'Mutasi Divisi Operasional ke IT',
                'from_division' => 'Operasional',
                'from_position' => 'Staff Operasional',
                'to_division' => 'IT',
                'to_position' => 'IT Staff',
                'reference_number' => 'SK/HRD/2026/042',
                'start_date' => now(),
                'end_date' => null,
                'created_by' => $user->id,
            ]);
        } if($request->category === 'committee'){
            CareerLog::create([
                'user_id' => $request->user_id,
                'category' => 'committee',
                'title' => 'Family Gathering & HUT Perusahaan 2026',
                'role' => 'Ketua Panitia',
                'start_date' => '2026-10-01',
                'end_date' => '2026-11-15',
                'notes' => 'Koordinator utama acara tahunan perusahaan.',
                'created_by' => $user->id,
            ]);
        }
    }
}

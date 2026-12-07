<?php

namespace App\Http\Controllers;

use App\Models\CareerLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CareerLogController extends Controller
{
    public function store(Request $request){
        $request->validate([
            'user_id' => 'required',
            'category' => 'required',
            'title' => 'required',
            'start_date' => 'required',
        ]);

        // dd($request);

        $user = Auth::user();

        if($request->category === 'mutation'){
            CareerLog::create([
                'user_id' => $request->user_id,
                'category' => 'mutation',
                'title' => $request->title,
                'from_division' => $request->from_division,
                'from_position' => $request->from_position,
                'to_division' => $request->to_division,
                'to_position' => $request->to_position,
                'reference_number' => $request->reference_number,
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
                'created_by' => $user->id,
                'notes' => $request->notes
            ]);
        } if($request->category === 'committee'){
            CareerLog::create([
                'user_id' => $request->user_id,
                'category' => 'committee',
                'title' => $request->title,
                'role' => $request->role,
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
                'reference_number' => $request->reference_number,
                'notes' => $request->notes,
                'created_by' => $user->id,
            ]);
        } if($request->category === 'delegation'){
                CareerLog::create([
                    'user_id' => $request->user_id,
                    'category' => 'delegation',
                    'title' => $request->title,
                    'to_division' => $request->to_division,
                    'to_position' => $request->to_position,
                    'role' => 'Pelaksana Tugas Sementara',
                    'reference_number' => $request->reference_number,
                    'notes' => $request->notes,
                    'start_date' => $request->start_date,
                    'end_date' => $request->end_date,
                    'created_by' => $user->id,
                ]);
        }
    }

    public function update(Request $request, $careerLog){
        $request->validate([
            'user_id' => 'required',
            'category' => 'required',
            'title' => 'required',
            'start_date' => 'required',
        ]);

        // dd($request);

        $user = Auth::user();

        $careerLog = CareerLog::where('id', $careerLog)->first();

        if($request->category === 'mutation'){
            $careerLog->update([
                'user_id' => $request->user_id,
                'category' => 'mutation',
                'title' => $request->title,
                'from_division' => $request->from_division,
                'from_position' => $request->from_position,
                'to_division' => $request->to_division,
                'to_position' => $request->to_position,
                'reference_number' => $request->reference_number,
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
                'created_by' => $user->id,
                'notes'=>$request->notes,
            ]);
        } if($request->category === 'committee'){
            $careerLog->update([
                'user_id' => $request->user_id,
                'category' => 'committee',
                'title' => $request->title,
                'role' => $request->role,
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
                'reference_number' => $request->reference_number,
                'notes' => $request->notes,
                'created_by' => $user->id,
            ]);
        } if($request->category === 'delegation'){
                $careerLog->update([
                    'user_id' => $request->user_id,
                    'category' => 'delegation',
                    'title' => $request->title,
                    'to_division' => $request->to_division,
                    'to_position' => $request->to_position,
                    'role' => 'Pelaksana Tugas Sementara',
                    'reference_number' => $request->reference_number,
                    'notes' => $request->notes,
                    'start_date' => $request->start_date,
                    'end_date' => $request->end_date,
                    'created_by' => $user->id,
                ]);
        }
    }
    public function destroy(Request $request, $careerLog){
        $careerLog = CareerLog::findOrFail($careerLog);

        $careerLog->delete();

        return back()->with('success', 'Career log deleted successfully.');
    }
}

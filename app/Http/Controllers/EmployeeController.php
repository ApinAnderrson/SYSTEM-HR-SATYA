<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class EmployeeController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:active,inactive'],
        ]);

        $employees = User::query()
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->search;

                $query->where(function ($query) use ($search) {
                    $query
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('nik', 'like', "%{$search}%")
                        ->orWhere('office', 'like', "%{$search}%")
                        ->orWhere('position', 'like', "%{$search}%");
                });
            })
            ->when(
                in_array($request->status, ['active', 'inactive']),
                function ($query) use ($request) {
                    $query->where(
                        'is_active',
                        $request->status === 'active'
                    );
                }
            )
            ->orderBy('nik')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('UserManagement/Employee/Index', [
            'employees' => $employees,
            'filters' => $filters,
        ]);
    }

    public function store(Request $request){
        // dd($request);    
        $request->validate([
            'nik' => 'required',
            'name' => 'required',
            'religion' => 'required',
            'gender' => 'required',
            'office' => 'required',
            'hierarchy' => 'required',
            'position_name' => 'required',
            'division' => 'required',
            'address' => 'required',
            'marriage_status' => 'required',
            'worship_visit' => 'required',
            'birth_date' => 'required',
            'date_of_entry' => 'required',
            'remaining_annual_leave' => 'required',
            'blockleave_status' => 'required',
            'password' => 'required',
            'signature_link' => 'required',
            'num_tlp' => 'required',
        ]);

        // dd($request);
        User::create([
            'nik' => $request['nik'],
            'is_active' => 1,
            'name' => $request['name'],
            'religion' => $request['religion'],
            'gender' => $request['gender'],
            'office' => $request['office'],
            'hierarchy' => $request['hierarchy'],
            'position_name' => $request['position_name'],
            'division' => $request['division'],
            'address' => $request['address'],
            'marriage_status' => $request['marriage_status'],
            'worship_visit' => $request['worship_visit'],
            'birth_date' => $request['birth_date'],
            'date_of_entry' => $request['date_of_entry'],
            'remaining_annual_leave' => $request['remaining_annual_leave'],
            'blockleave_status' => $request['blockleave_status'],
            'password' => Hash::make($request['password']),
            'signature_link' => $request['signature_link'],
            'num_tlp' => $request['num_tlp'],
        ]);
    }
    public function update(Request $request, $id){
        // dd($request);    
        $request->validate([
            'nik' => 'required',
            'name' => 'required',
            'religion' => 'required',
            'gender' => 'required',
            'office' => 'required',
            'hierarchy' => 'required',
            'position_name' => 'required',
            'division' => 'required',
            'address' => 'required',
            'marriage_status' => 'required',
            'worship_visit' => 'required',
            'birth_date' => 'required',
            'date_of_entry' => 'required',
            'remaining_annual_leave' => 'required',
            'blockleave_status' => 'required',
            'signature_link' => 'required',
            'num_tlp' => 'required',
        ]);

        $user = user::where('id', $id)->firstOrFail();

        if($request->password != ''){
            User::create([
                'nik' => $request['nik'],
                'is_active' => 1,
                'name' => $request['name'],
                'religion' => $request['religion'],
                'gender' => $request['gender'],
                'office' => $request['office'],
                'hierarchy' => $request['hierarchy'],
                'position_name' => $request['position_name'],
                'division' => $request['division'],
                'address' => $request['address'],
                'marriage_status' => $request['marriage_status'],
                'worship_visit' => $request['worship_visit'],
                'birth_date' => $request['birth_date'],
                'date_of_entry' => $request['date_of_entry'],
                'remaining_annual_leave' => $request['remaining_annual_leave'],
                'blockleave_status' => $request['blockleave_status'],
                'password' => Hash::make($request['password']),
                'signature_link' => $request['signature_link'],
                'num_tlp' => $request['num_tlp'],
            ]);
        }

        // dd($request);
        User::create([
            'nik' => $request['nik'],
            'is_active' => 1,
            'name' => $request['name'],
            'religion' => $request['religion'],
            'gender' => $request['gender'],
            'office' => $request['office'],
            'hierarchy' => $request['hierarchy'],
            'position_name' => $request['position_name'],
            'division' => $request['division'],
            'address' => $request['address'],
            'marriage_status' => $request['marriage_status'],
            'worship_visit' => $request['worship_visit'],
            'birth_date' => $request['birth_date'],
            'date_of_entry' => $request['date_of_entry'],
            'remaining_annual_leave' => $request['remaining_annual_leave'],
            'blockleave_status' => $request['blockleave_status'],
            'password' => Hash::make($request['password']),
            'signature_link' => $request['signature_link'],
            'num_tlp' => $request['num_tlp'],
        ]);
    }
}
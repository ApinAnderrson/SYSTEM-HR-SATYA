<?php

namespace App\Http\Controllers;

use App\Models\Nominative;
use App\Models\User;
use App\Models\CareerLog;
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
            ->with('careerLogs')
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

        $office = User::where('is_active', true)
            ->select('office')
            ->distinct()
            ->orderBy('office')
            ->pluck('office');

        return Inertia::render('UserManagement/Employee/Index', [
            'employees' => $employees,
            'filters' => $filters,
            'officeList' => $office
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
            'birth_date' => $request['birth_date'],
            'date_of_entry' => $request['date_of_entry'],
            'remaining_annual_leave' => $request['remaining_annual_leave'],
            'blockleave_status' => $request['blockleave_status'],
            'password' => Hash::make($request['password']),
            'signature_link' => $request['signature_link'],
            'num_tlp' => $request['num_tlp'],
        ]);
    }
    public function update(Request $request, $id)
    {
        // dd('hi');
        $request->validate([
            'nik' => 'required|unique:users,nik,' . $id, // Menghindari error Unique Constraint jika NIK tidak diubah
            'name' => 'required',
            'religion' => 'required',
            'gender' => 'required',
            'office' => 'required',
            'hierarchy' => 'required',
            'position_name' => 'required',
            'division' => 'required',
            'address' => 'required',
            'birth_date' => 'required',
            'date_of_entry' => 'required',
            'remaining_annual_leave' => 'required',
            'blockleave_status' => 'required',
            'signature_link' => 'required',
            'num_tlp' => 'required',
        ]);

        // 1. Cari user berdasarkan ID
        $user = User::where('id', $id)->firstOrFail();

        // 2. Siapkan data yang akan di-update
        $updateData = [
            'nik' => $request->nik,
            'is_active' => 1,
            'name' => $request->name,
            'religion' => $request->religion,
            'gender' => $request->gender,
            'office' => $request->office,
            'hierarchy' => $request->hierarchy,
            'position_name' => $request->position_name,
            'division' => $request->division,
            'address' => $request->address,
            'birth_date' => $request->birth_date,
            'date_of_entry' => $request->date_of_entry,
            'remaining_annual_leave' => $request->remaining_annual_leave,
            'blockleave_status' => $request->blockleave_status,
            'signature_link' => $request->signature_link,
            'num_tlp' => $request->num_tlp,
        ];

        // 3. Jika password diisi, masukkan ke array update
        if ($request->filled('password')) {
            $updateData['password'] = Hash::make($request->password);
        }

        // 4. Lakukan update pada instance $user
        $user->update($updateData);

        return redirect()->back()->with('success', 'Data user berhasil diperbarui!');
    }

    public function destroy($id)
    {
        $user = User::findOrFail($id);
        $user->update(['is_active' => 0]); // Set is_active menjadi 0 (nonaktif)

        return redirect()->back()->with('success', 'Data user berhasil dihapus!');
    }
}


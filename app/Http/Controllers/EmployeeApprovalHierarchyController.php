<?php

namespace App\Http\Controllers;

use App\Models\EmployeeApprovalHierarchy;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EmployeeApprovalHierarchyController extends Controller
{
    public function index(){
        $employees = User::where('is_active', '=', 1)->get();
        $positionName = User::where('is_active', true)
            ->select('position_name')
            ->distinct()
            ->orderBy('position_name')
            ->pluck('position_name');
        $office = User::where('is_active', true)
            ->select('office')
            ->distinct()
            ->orderBy('office')
            ->pluck('office');
        $hierarchies = EmployeeApprovalHierarchy::all();
        return Inertia::render('UserManagement/Employee/EmployeeHierarchy', [
            'employees' => $employees,
            'positionNameList' => $positionName,
            'officeList' => $office,
            'hierarchies' => $hierarchies,
        ]);
    }
    public function store(Request $request){
        $validate = $request->validate([
            'positionName' => 'required|string',
            'office' => 'required|string',
            'kabag' => 'nullable',
            'manager' => 'nullable',
            'director_1' => 'nullable',
            'director_2' => 'nullable',
        ]);

        $exist = EmployeeApprovalHierarchy::
            where('requester_office', $validate['office'])
            ->where('requester_position_name', $validate['positionName'])->exists();

        if($exist){
            return back()->withErrors([
                'approval_route' => 'Jalur persetujuan untuk kantor dan posisi tersebut telah tersedia.'
            ])
            ->withInput();
        }

        $approvalUsers = array_filter([
            $validate['kabag'] ?? null,
            $validate['manager'] ?? null,
            $validate['director_1'] ?? null,
            $validate['director_2'] ?? null,
        ]);

        

        if(count($approvalUsers) < 2){
            return back()->withErrors([
                'approval_hierarchy' => 'Minimal harus memilih 2 jalur persetujuan.'
            ])->withInput();
        }

        EmployeeApprovalHierarchy::create([
            'requester_office' => $validate['office'],
            'requester_position_name' => $validate['positionName'],
            'kabag_user_id' => $validate['kabag'] ?? null,
            'manager_user_id' => $validate['manager'] ?? null,
            'director_1_user_id' => $validate['director_1'] ?? null,
            'director_2_user_id' => $validate['director_2'] ?? null,
        ]);

        return back()->with('success', 'Jalur persetujuan berhasil dicatat.');
    }
    
    public function update(Request $request, $id){
        // dd($request);
        $validate = $request->validate([
            'positionName' => 'required|string',
            'office' => 'required|string',
            'kabag' => 'nullable',
            'manager' => 'nullable',
            'director_1' => 'nullable',
            'director_2' => 'nullable',
        ]);

        // dd($validate);

        $hierarchy = EmployeeApprovalHierarchy::where('id', $id)->firstOrFail();

        $approvalUsers = array_filter([
            $validate['kabag'] ?? null,
            $validate['manager'] ?? null,
            $validate['director_1'] ?? null,
            $validate['director_2'] ?? null,
        ]);

        if(count($approvalUsers) < 2){
            return back()->withErrors([
                'approval_hierarchy' => 'Minimal harus memilih 2 jalur persetujuan.'
            ])->withInput();
        }

        $hierarchy->update([
            'requester_office' => $validate['office'],
            'requester_position_name' => $validate['positionName'],
            'kabag_user_id' => $validate['kabag'] ?? null,
            'manager_user_id' => $validate['manager'] ?? null,
            'director_1_user_id' => $validate['director_1'] ?? null,
            'director_2_user_id' => $validate['director_2'] ?? null,
        ]);

        return back()->with('success', 'Jalur persetujuan berhasil dicatat.');
    }

    public function delete(Request $request, $id){
        $hierarchyEmployee = EmployeeApprovalHierarchy::where('id', $id)->firstOrFail();

        $hierarchyEmployee->delete();

        return back()->with('message', 'Berhasil menghapus pertanyaan.');
    }
}

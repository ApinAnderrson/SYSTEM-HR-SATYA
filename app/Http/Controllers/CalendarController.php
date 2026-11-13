<?php

namespace App\Http\Controllers;

use App\Models\Calendar;
use App\Models\CalendarGroupEvent;
use App\Models\CalendarGroupMember;
use App\Models\LeaveRequest;
use App\Models\PermissionRequest;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class CalendarController extends Controller
{
    public function index(Request $request){
        $request->validate([
            'year' => 'nullable',
            'activeTabs' => 'nullable'
        ]);
        // dd($request->year);
        // if($request->activeTabs == 'group'){
        $users = User::where('is_active', 1)->get();
        //     return Inertia::render('MainMenu/Calendar/CalendarSatya', [
        //         'users' => $users,
        //         'group' => 'group'
        //     ]);
        // }
        $user = Auth::user();
        $groupId = CalendarGroupMember::where('user_id', $user->id)->pluck('group_id');
        // dd($group);
        $event = Calendar::whereYear('date', $request->year ?? now()->year)->whereIn('group_id', $groupId)->with('group')->get(); 
        // dd($group, $event);
        $leave = LeaveRequest::whereYear('start_date', $request->year ?? now()->year)->where('status', 'approved')->with('userLeaveRequest:id,name')->get();
        $employeeBirthday = User::where('is_active', 1)->select('id','name','birth_date')->get();
        $permission = PermissionRequest::whereYear('permission_date_from', $request->year ?? now()->year)->where('status', 'approved')->with('userPermissionRequest')->get();
        $groupEvents = CalendarGroupEvent::with('members.userDetails:id,name,position_name,office')->get();
                            
        // dd($groupMembers);
        // dd($event);
        return Inertia::render('MainMenu/Calendar/CalendarSatya', [
            'events' => $event,
            'leaves' => $leave,
            'employeeBirthdays' => $employeeBirthday,
            'permissions' => $permission,
            'users' => $users,
            'groupEvents' => $groupEvents
        ]);
    }

    public function store(Request $request)
    {
        // 1. Validasi input
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'group' => ['required'], // Atau 'required|string' jika dinamis
            'category' => ['required', 'string', 'in:Libur,Event,Birthday'], // Atau 'required|string' jika dinamis
            'date' => ['required', 'date'],
            'start_time' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
        ]);

        
        // dd($validated);
        
        try {
            $time = Carbon::createFromFormat('H:i', $validated['start_time'])->format('H:i');

            // dd($time);
            // 2. Simpan ke database dengan proteksi transaksi
            DB::transaction(function () use ($validated) {
                Calendar::create([
                    'title' => $validated['title'],
                    'group_id' => $validated['group'],
                    'category' => $validated['category'],
                    'date' => $validated['date'],
                    'start_time' => Carbon::createFromFormat('H:i', $validated['start_time'])->format('H:i') ?? null,
                    'description' => $validated['description'] ?? null,
                    'created_by' => Auth::id(),
                ]);
            });

            // 3. Respon sukses untuk Inertia
            return back()->with('success', 'Berhasil membuat agenda baru.');

        } catch (\Throwable $e) {
            // Catat error teknis ke log Laravel
            Log::error('Failed to create calendar event: ' . $e->getMessage(), [
                'user_id' => Auth::id(),
                'request' => $request->all(),
            ]);

            // 4. Respon gagal yang ditangkap oleh onError di React/Inertia
            return back()->withErrors([
                'error' => 'Terjadi kesalahan sistem saat menyimpan agenda. Silakan coba lagi.'
            ]);
        }
    }

    public function update(Request $request, $id){
        $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'group' => ['required'], // Atau 'required|string' jika dinamis
            'category' => ['required', 'string', 'in:Libur,Event,Birthday'], // Atau 'required|string' jika dinamis
            'date' => ['required', 'date'],
            'start_time' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
        ]);
        
        $selectedEvent = Calendar::where('id', $id)->firstOrFail();

        // dd($request['group']);
        
        $selectedEvent->update([
            'title' => $request['title'],
            'group_id' => strval($request['group']['id']),
            'category' => $request['category'],
            'date' => $request['date'],
            'start_time' => $request['start_time'] ?? null,
            'description' => $request['description'] ?? null,
        ]);

        return back()->with('success', 'Berhasil memperbarui data.');
    }
    
    public function delete(Request $request, $id){
        $arrayIds = explode(',', $id);
        // dd($id, $request, $array);
        foreach ($arrayIds as $key => $value) {
            $selectedEvent = Calendar::where('id', $value)->firstOrFail();
            $selectedEvent->delete();
        }

        return back()->with('success', 'Berhasil menghapus data.');

    }
}

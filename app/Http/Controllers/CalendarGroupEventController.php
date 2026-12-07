<?php

namespace App\Http\Controllers;

use App\Models\CalendarGroupEvent;
use App\Models\CalendarGroupMember;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class CalendarGroupEventController extends Controller
{
    public function store(Request $request){
        $request->validate([
            'groupName' => 'required',
            'addedMembers' => 'required',
        ]);
        // dd($request->addedMembers['selectedUsers']);

        $user = Auth::user();

        $members = $request->addedMembers['selectedUsers'];

        $calendarGroup = CalendarGroupEvent::create([
            'group_name' => $request->groupName,
            'created_by' => $user->id,
        ]);

        $calendarGroupId = $calendarGroup->id;

        foreach ($members as $key => $value) {
            CalendarGroupMember::create([
                'user_id' => $value['user_id'],
                'group_id' => $calendarGroupId,
                'joined_at' => Carbon::now(),
            ]);
        }
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'groupName' => 'required|string',
            'addedMembers' => 'required|array',
            'addedMembers.selectedUsers' => 'required|array',
        ]);

        $user = Auth::user();

        // Use DB Transaction to ensure data consistency
        DB::transaction(function () use ($request, $id, $user) {
            // 1. Update the parent event/group
            CalendarGroupEvent::where('id', $id)->update([
                'group_name' => $request->groupName,
                'created_by' => $user->id,
            ]);

            // 2. Remove existing members for this group
            CalendarGroupMember::where('group_id', $id)->delete();

            // 3. Extract new member IDs from the request
            $selectedUsers = $request->addedMembers['selectedUsers'];

            // 4. Attach new members
            foreach ($selectedUsers as $userData) {
                // dd($se);
                // Adjust 'id' key if $userData is an array/object, e.g., $userData['id'] or $userData
                $userId = is_array($userData) ? $userData['user_id'] : $userData;

                CalendarGroupMember::create([
                    'user_id' => $userId,
                    'group_id' => $id,
                    'joined_at' => Carbon::now(),
                ]);
            }
        });

        return redirect()->back()->with('success', 'Group updated successfully.');
    }

    public function destroy($id)
    {
        // Use DB Transaction to ensure data consistency
        DB::transaction(function () use ($id) {
            // 1. Delete all members associated with this group
            // $calendarMember = CalendarGroupMember::where('group_id', $id)->get();
            // $calendarGroupEvent = CalendarGroupEvent::where('id', $id)->get();
            // dd($calendarMember, $calendarGroupEvent);
            CalendarGroupMember::where('group_id', $id)->delete();

            // 2. Delete the group itself
            CalendarGroupEvent::where('id', $id)->delete();
        });

        return redirect()->back()->with('success', 'Group deleted successfully.');
    }
}

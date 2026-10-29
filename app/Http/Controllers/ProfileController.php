<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function index(){
        return Inertia::render('UserManagement/Profile/UserProfile');
    }

    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $request->user()->fill($request->validated());

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        return Redirect::route('profile.edit');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }

    public function updateSignature(Request $request){
        $validate = $request->validate([
            'signature' => 'required',
        ]);

        // dd($validate['signature']);
        /** @var \App\Models\User $user */
        $user = Auth::user();

        $user->update([
            'signature_link' => $validate['signature'],
        ]);
        return back()->with('success','Tanda tangan sudah terupdate');
    }
    
    public function updatePassword(Request $request){
        // dd($request);
        $validate = $request->validate([
            'password' => 'required',
        ]);

        /** @var \App\Models\User $user */
        $user = Auth::user();

        $user->update([
            'password' => Hash::make($validate['password']),
        ]);
        return back()->with('success','Tanda tangan sudah terupdate');
    }

    public function updateInformation(Request $request){
        $validate = $request->validate([
            'name' => 'required',
            'religion' => 'required',
            'gender' => 'required',
            'address' => 'required',
            'marriage_status' => 'required',
            'worship_status' => 'required',
            'birth_date' => 'required',
            'num_tlp' => 'required',
        ]);

        /**
         * @var \App\Models\User
         */
        $user = Auth::user();

        $user->update([
            'name' => $validate['name'],
            'religion' => $validate['religion'],
            'gender' => $validate['gender'],
            'address' => $validate['address'],
            'marriage_status' => $validate['marriage_status'],
            'worship_visit' => $validate['worship_visit'],
            'birth_date' => $validate['birth_date'],
            'num_tlp' => $validate['num_tlp'],
        ]);
    }
}

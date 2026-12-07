<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use App\Models\Nominative;
use App\Models\CareerLog;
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
        $userId = Auth::user()->id;
        $nominatives = Nominative::where('user_id', $userId)->first();
        $careerLogs = CareerLog::where('user_id', $userId)->get();

        return Inertia::render('UserManagement/Profile/UserProfile', [
            'nominatives' => $nominatives,
            'careerLogs' => $careerLogs,
        ]);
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
        // dd($request);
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
            'birth_date' => $validate['birth_date'],
            'num_tlp' => $validate['num_tlp'],
        ]);
    }
    
    public function updateNullableData(Request $request, $id){
        $validate = $request->validate([
            'name' => 'required',
            'religion' => 'required',
            'gender' => 'required',
            'address' => 'required',
            'birth_date' => 'required',
            'num_tlp' => 'required',
            'email' => 'required',
            'signature_link' => 'required',
        ]);

        // dd($request, $id);
        /**
         * @var \App\Models\User
         */
        $user = Auth::user();

        $user->update([
            'name' => $validate['name'],
            'religion' => $validate['religion'],
            'gender' => $validate['gender'],
            'address' => $validate['address'],
            'birth_date' => $validate['birth_date'],
            'num_tlp' => $validate['num_tlp'],
            'email' => $validate['email'],
            'signature_link' => $validate['signature_link'],
        ]);

        if($user['update_nominative'] === 0){
            return redirect('/complete-nominative');
        }

        return redirect('/dashboard');
    }
}

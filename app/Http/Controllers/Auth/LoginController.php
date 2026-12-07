<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

use App\Models\User;

class LoginController extends Controller
{
    public function create()
    {
        return Inertia::render('Auth/Login');
    }

public function store(Request $request)
{
    $credentials = $request->validate([
        'nik' => ['required', 'string'],
        'password' => ['required', 'string'],
    ]);

    // 1. Check if user with the given NIK exists
    $user = User::where('nik', $credentials['nik'])->first();

    if (! $user) {
        throw ValidationException::withMessages([
            'nik' => 'NIK tidak terdaftar atau user tidak ditemukan.',
        ]);
    }

    // 2. Attempt authentication (checks password)
    if (! Auth::attempt($credentials)) {
        throw ValidationException::withMessages([
            'password' => 'Kata sandi yang Anda masukkan salah.',
        ]);
    }

    $request->session()->regenerate();

    return redirect()->intended('/dashboard');
}

    public function destroy(Request $request)
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login');
    }
}
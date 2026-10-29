<?php

namespace App\Http\Controllers;

use App\Models\Calendar;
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
            'year' => 'nullable'
        ]);
        $event = Calendar::whereYear('date', now()->year)->get(); 

        // dd($event);
        return Inertia::render('MainMenu/Calendar/CalendarSatya', [
            'event' => $event,
        ]);
    }

    public function store(Request $request)
    {
        // 1. Validasi input
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'in:Libur,Event'], // Atau 'required|string' jika dinamis
            'date' => ['required', 'date'],
            'start_time' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
        ]);

        try {
            // 2. Simpan ke database dengan proteksi transaksi
            DB::transaction(function () use ($validated) {
                Calendar::create([
                    'title' => $validated['title'],
                    'category' => $validated['category'],
                    'date' => $validated['date'],
                    'start_time' => $validated['start_time'] ?? null,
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
}

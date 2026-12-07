<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class AttendancesController extends Controller
{
    private const STATUSES = ['hadir', 'terlambat', 'libur', 'alpha'];

    public function index(Request $request)
    {
        $user = $request->user();

        // dd($request->selectedUser);

        // HR & admin see everyone, other employees only see themselves (see AppServiceProvider)
        $canViewAll = (strtolower($user->position_name) === 'HRD' || strtolower($user->position_name) === 'admin') ? true : false;
        // Month filter "2026-10" (defaults to the current month)
        $month = $this->parseMonth($request->input('month'));
        $start = $month->startOfMonth()->toDateString();
        $end = $month->endOfMonth()->toDateString();

        $status = in_array($request->input('status'), self::STATUSES, true) ? $request->input('status') : null;
        $search = $canViewAll ? trim((string) $request->input('search')) : '';
        $hasNik = Schema::hasColumn('users', 'nik');

        $query = Attendance::query()
            ->whereBetween('date', [$start, $end.' 23:59:59'])
            // The important line: normal employees can never see other people's rows
            ->when(! $canViewAll, fn (Builder $q) => $q->where('user_id', $user->id))
            ->when($canViewAll && $request->filled('selectedUser'), fn (Builder $q) => $q->where('user_id', $request->selectedUser))
            ->when($search !== '', function (Builder $q) use ($search, $hasNik) {
                $q->whereHas('user', function (Builder $u) use ($search, $hasNik) {
                    $u->where('name', 'like', "%{$search}%")
                        ->when($hasNik, fn (Builder $u) => $u->orWhere('nik', 'like', "%{$search}%"));
                });
            });

        // Summary for the cards (before the status filter, so all counts stay visible)
        $summary = (clone $query)
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $totals = (clone $query)
            ->selectRaw('coalesce(sum(late_minutes), 0) as late, coalesce(sum(overtime_minutes), 0) as overtime')
            ->first();

        $attendances = $query
            ->when($status, fn (Builder $q) => $q->where('status', $status))
            ->with(['user' => fn ($u) => $u->select($hasNik ? ['id', 'name', 'nik'] : ['id', 'name'])])
            ->orderByDesc('date')
            ->orderBy('user_id')
            ->paginate($canViewAll ? 50 : 31)
            ->withQueryString();
        
        $attendanceEmployees = null;
        
        if($canViewAll){
            $attendanceEmployees = User::whereIn('id', 
                Attendance::select('user_id')->whereBetween('date', [$start, $end]))->orderBy('name')->get(['id', 'name']);
        }

        return Inertia::render('MainMenu/Attendance/Index', [
            'attendances' => $attendances,
            'canViewAll' => $canViewAll,
            'summary' => [
                'hadir' => (int) ($summary['hadir'] ?? 0),
                'terlambat' => (int) ($summary['terlambat'] ?? 0),
                'libur' => (int) ($summary['libur'] ?? 0),
                'alpha' => (int) ($summary['alpha'] ?? 0),
                'late_minutes' => (int) $totals->late,
                'overtime_minutes' => (int) $totals->overtime,
            ],
            'filters' => [
                'month' => $month->format('Y-m'),
                'status' => $status ?? '',
                'search' => $search,
            ],
            'attendanceEmployees' => $attendanceEmployees,
        ]);
    }

    private function parseMonth(?string $value): CarbonImmutable
    {
        if ($value && preg_match('/^\d{4}-\d{2}$/', $value)) {
            try {
                return CarbonImmutable::createFromFormat('!Y-m', $value);
            } catch (\Throwable) {
                // fall back to the current month
            }
        }

        return CarbonImmutable::now()->startOfMonth();
    }
}

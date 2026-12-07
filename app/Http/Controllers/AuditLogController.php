<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AuditLogController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->only(['search', 'event', 'module', 'date_from', 'date_to']);

        // Daftar modul = nama class pendek dari auditable_type
        // contoh: "App\Models\Employee" -> "Employee"
        $moduleMap = AuditLog::query()
            ->whereNotNull('auditable_type')
            ->distinct()
            ->pluck('auditable_type')
            ->groupBy(fn ($type) => class_basename($type));

        $logs = AuditLog::query()
            ->with('user:id,name,nik')

            ->when($filters['search'] ?? null, function ($query, $search) {
                $like = "%{$search}%";

                $query->where(function ($q) use ($like) {
                    $q->whereHas('user', function ($u) use ($like) {
                        $u->where('name', 'ilike', $like)
                          ->orWhere('nik', 'ilike', $like);
                    })
                    ->orWhere('event', 'ilike', $like)
                    ->orWhere('auditable_type', 'ilike', $like)
                    ->orWhere('auditable_id', 'ilike', $like)
                    // ip_address di PostgreSQL bertipe inet, harus di-cast ke text
                    ->orWhereRaw('ip_address::text ilike ?', [$like]);
                });
            })

            ->when($filters['event'] ?? null, fn ($q, $event) => $q->where('event', $event))

            ->when($filters['module'] ?? null, function ($q, $module) use ($moduleMap) {
                $q->whereIn('auditable_type', $moduleMap->get($module, collect())->all());
            })

            ->when($filters['date_from'] ?? null, fn ($q, $date) => $q->whereDate('created_at', '>=', $date))
            ->when($filters['date_to'] ?? null, fn ($q, $date) => $q->whereDate('created_at', '<=', $date))

            ->latest()
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('AuditLog/Index', [
            'logs'    => $logs,
            'modules' => $moduleMap->keys()->sort()->values(),
            'filters' => $filters,
        ]);
    }
}

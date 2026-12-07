<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use App\Models\Nominative;
use Illuminate\Support\Facades\Auth;

class EnsureProfileIsComplete
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if ($user && !$user->hasCompletedProfile()) {
            // Routes that must always be reachable
            if ($request->routeIs('profile.complete.*') || $request->routeIs('logout')) {
                return $next($request);
            }

            if ($user->hierarchy === 'Guest') {
                $user->update([
                    'update_nominative' => 1,
                ]);
                Nominative::updateOrCreate(
            ['user_id' => $user->id],
            [
                'user_id' => $user->id,
                'nip' => $request->nip ?? $user->nik,
                'full_name' => $request->full_name ?? $request->name,
                'place_of_birth' => $request->place_of_birth ?? $request->birth_place,
                'date_of_birth' => $request->date_of_birth ?? $request->birth_date,
                'position' => $request->position ?? $request->position_name,
                'department' => $request->department ?? $request->division,
                'date_joined' => $request->date_joined ?? $request->date_of_entry,
                'domicile_address' => $request->domicile_address ?? $request->address,
                'phone_number' => $request->phone_number ?? $request->num_tlp,
                'gender' => $request->gender,
                'marital_status' => $request->marital_status ?? $request->marriage_status,
            ]
        );
            }

            return redirect()->route('profile.complete.index');
        }
        return $next($request);
    }
}

<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasPosition
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$positions
     */
    public function handle(Request $request, Closure $next, string ...$positions): Response
    {
        $user = $request->user();

        if (! $user) {
            abort(401);
        }

        $allowedPositions = array_map('trim', $positions);
        $userPosition = trim((string) $user->position_name); // sesuaikan nama kolom position di model User

        if (! in_array($userPosition, $allowedPositions, true)) {
            abort(403, 'Anda tidak memiliki hak akses posisi untuk halaman ini.');
        }

        return $next($request);
    }
}
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasHierarchy
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$checks
     */
    public function handle(Request $request, Closure $next, string ...$checks): Response
    {
        $user= $request->user();

        if(!$user){
            abort(401);
        }

        $userHierarchy = strtolower(trim((string) $user->hierarchy));
        $userPosition = strtolower(trim((string) ($user->position_name ?? '')));

        if($userHierarchy === 'admin');

        foreach ($checks as $check) {
            $check = trim($check);

            // Check position if prefixed with 'pos:'
            if (str_starts_with(strtolower($check), 'pos:')) {
                $targetPos = strtolower(substr($check, 4));
                if ($userPosition === $targetPos) {
                    return $next($request);
                }
                continue;
            }

            // Otherwise check hierarchy
            if (strtolower($check) === $userHierarchy) {
                return $next($request);
            }
        }

        abort(403, 'Anda tidak memiliki hak akses untuk halaman ini.');

        return $next($request);
    }
}

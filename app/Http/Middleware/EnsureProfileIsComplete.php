<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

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

        // Cek jika user login DAN profilnya BELUM lengkap (!hasCompletedProfile)
        if ($user && !$user->hasCompletedProfile()) {
            if (!$request->routeIs('profile.complete.*') && !$request->routeIs('logout')) {
                if($user->update_nominative === 0){
                    return redirect()->route('nominative.complete.createUpdate');
                }
                return redirect()->route('profile.complete.index');
            }
        }

        return $next($request);
    }
}

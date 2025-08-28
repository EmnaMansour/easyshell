<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, $role)
    {
        if (Auth::check() && Auth::user()->role === $role) {
            return $next($request);
        }

        // Si c'est une requête Inertia, renvoyer une réponse Inertia propre
        if ($request->header('X-Inertia')) {
            return inertia('Errors/403', [
                'message' => 'Accès refusé'
            ])->toResponse($request)->setStatusCode(403);
        }

        // Sinon renvoyer un simple 403
        abort(403, 'Accès refusé');
    }
}

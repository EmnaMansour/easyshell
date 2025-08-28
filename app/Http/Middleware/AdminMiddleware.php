<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminMiddleware
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Vérifier si l'utilisateur est connecté
        if (!auth()->check()) {
            return redirect()->route('login');
        }

        $user = auth()->user();

        // Vérifier si l'utilisateur a le rôle admin ou super-admin
        if (!$user->hasRole(['admin', 'super-admin'])) {
            // Pour les requêtes AJAX/Inertia
            if ($request->expectsJson() || $request->header('X-Inertia')) {
                abort(403, 'Accès non autorisé');
            }

            // Pour les requêtes normales
            return redirect()->route('dashboard')->with('error', 'Accès non autorisé');
        }

        return $next($request);
    }
}

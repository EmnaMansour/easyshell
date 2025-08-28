<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserManagementController extends Controller
{
    public function index()
    {
        $currentUser = auth()->user();

        // Seuls admin et admin_systeme peuvent accéder
        if (!in_array($currentUser->role, ['admin', 'admin_systeme'])) {
            return redirect()->route('dashboard')
                ->with('error', 'Accès non autorisé à la gestion des utilisateurs');
        }

        $users = User::select('id', 'name', 'email', 'role', 'created_at')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($user) {
                return [
                    'id' => (string) $user->id,
                    'username' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'roleLabel' => $user->role_label,
                    'createdAt' => $user->created_at->toISOString(),
                ];
            });

        return Inertia::render('UserManagement', [
            'users' => $users,
            'roles' => User::ROLES,
            'currentUser' => [
                'id' => (string) $currentUser->id,
                'username' => $currentUser->name,
                'email' => $currentUser->email,
                'role' => $currentUser->role,
                'roleLabel' => $currentUser->role_label
            ]
        ]);
    }

    public function store(Request $request)
    {
        $currentUser = auth()->user();

        // Seul admin peut créer
        if ($currentUser->role !== 'admin') {
            return redirect()->back()->with('error', 'Permissions insuffisantes');
        }

        $validated = $request->validate([
            'username' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role' => 'required|in:admin,admin_systeme,support'
        ]);

        User::create([
            'name' => $validated['username'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'email_verified_at' => now(),
        ]);

        return redirect()->back()->with('success', 'Utilisateur créé avec succès');
    }

    public function update(Request $request, User $user)
    {
        $currentUser = auth()->user();

        // Seul admin peut modifier
        if ($currentUser->role !== 'admin') {
            return redirect()->back()->with('error', 'Permissions insuffisantes');
        }

        $validated = $request->validate([
            'username' => 'required|string|max:255',
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password' => 'nullable|string|min:8',
            'role' => ['required', 'in:support,admin,admin_systeme']
        ]);

        $updateData = [
            'name' => $validated['username'],
            'email' => $validated['email'],
            'role' => $validated['role']
        ];

        if (!empty($validated['password'])) {
            $updateData['password'] = Hash::make($validated['password']);
        }

        $user->update($updateData);

        return redirect()->back()->with('success', 'Utilisateur mis à jour avec succès ✅');
    }

    public function destroy(User $user)
    {
        $currentUser = auth()->user();

        // Seul admin peut supprimer
        if ($currentUser->role !== 'admin') {
            return redirect()->back()->with('error', 'Permissions insuffisantes');
        }

        if ($user->id === $currentUser->id) {
            return redirect()->back()->with('error', 'Vous ne pouvez pas supprimer votre propre compte ❌');
        }

        $user->delete();

        return redirect()->back()->with('success', 'Utilisateur supprimé avec succès ✅');
    }
}

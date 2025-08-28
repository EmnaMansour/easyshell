<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class PasswordController extends Controller
{
    /**
     * Display the password update form.
     */
    public function edit(): Response
    {
        return Inertia::render('Settings/Password');
    }

    /**
     * Update the user's password.
     */
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', Password::defaults(), 'confirmed'],
        ], [
            'current_password.current_password' => 'The current password is incorrect.',
            'password.confirmed' => 'The password confirmation does not match.',
        ]);

        // Mise à jour du mot de passe
        $request->user()->update([
            'password' => Hash::make($validated['password']),
        ]);

        // Redirige vers la page de modification avec un message success
        return redirect()->route('settings.password.edit')
                         ->with('success', 'Password updated successfully.');
    }
}

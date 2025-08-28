<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AppearanceController extends Controller
{
    /**
     * Display the appearance settings form.
     */
    public function edit(): Response
    {
        $user = auth()->user();

        return Inertia::render('Settings/Appearance', [
            'preferences' => [
                'theme' => $user->theme ?? 'system',
                'language' => $user->language ?? 'en',
                'timezone' => $user->timezone ?? config('app.timezone'),
                'date_format' => $user->date_format ?? 'Y-m-d',
                'time_format' => $user->time_format ?? '24',
                'notifications' => [
                    'email_notifications' => $user->email_notifications ?? true,
                    'push_notifications' => $user->push_notifications ?? true,
                    'desktop_notifications' => $user->desktop_notifications ?? false,
                    'sound_notifications' => $user->sound_notifications ?? true,
                ],
                'accessibility' => [
                    'high_contrast' => $user->high_contrast ?? false,
                    'large_text' => $user->large_text ?? false,
                    'reduce_motion' => $user->reduce_motion ?? false,
                ],
            ],
            'available_timezones' => $this->getAvailableTimezones(),
            'available_languages' => $this->getAvailableLanguages(),
        ]);
    }

    /**
     * Update the user's appearance preferences.
     */
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'theme' => ['required', Rule::in(['light', 'dark', 'system'])],
            'language' => ['required', Rule::in(array_keys($this->getAvailableLanguages()))],
            'timezone' => ['required', 'string', 'timezone'],
            'date_format' => ['required', Rule::in(['Y-m-d', 'd/m/Y', 'm/d/Y', 'F j, Y'])],
            'time_format' => ['required', Rule::in(['12', '24'])],
            'notifications' => ['required', 'array'],
            'notifications.email_notifications' => ['boolean'],
            'notifications.push_notifications' => ['boolean'],
            'notifications.desktop_notifications' => ['boolean'],
            'notifications.sound_notifications' => ['boolean'],
            'accessibility' => ['required', 'array'],
            'accessibility.high_contrast' => ['boolean'],
            'accessibility.large_text' => ['boolean'],
            'accessibility.reduce_motion' => ['boolean'],
        ]);

        $user = $request->user();

        // Mise à jour des préférences principales
        $user->update([
            'theme' => $validated['theme'],
            'language' => $validated['language'],
            'timezone' => $validated['timezone'],
            'date_format' => $validated['date_format'],
            'time_format' => $validated['time_format'],
            'email_notifications' => $validated['notifications']['email_notifications'],
            'push_notifications' => $validated['notifications']['push_notifications'],
            'desktop_notifications' => $validated['notifications']['desktop_notifications'],
            'sound_notifications' => $validated['notifications']['sound_notifications'],
            'high_contrast' => $validated['accessibility']['high_contrast'],
            'large_text' => $validated['accessibility']['large_text'],
            'reduce_motion' => $validated['accessibility']['reduce_motion'],
        ]);

        return back()->with('success', 'Appearance settings updated successfully.');
    }

    /**
     * Get available timezones.
     */
    private function getAvailableTimezones(): array
    {
        $timezones = [];
        foreach (timezone_identifiers_list() as $timezone) {
            $timezones[$timezone] = $timezone;
        }
        return $timezones;
    }

    /**
     * Get available languages.
     */
    private function getAvailableLanguages(): array
    {
        return [
            'en' => 'English',
            'fr' => 'Français',
            'es' => 'Español',
            'de' => 'Deutsch',
            'it' => 'Italiano',
            'pt' => 'Português',
            'ar' => 'العربية',
        ];
    }
}

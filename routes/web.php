<?php

use App\Http\Controllers\Auth\NewPasswordController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\ServerController;
use App\Http\Controllers\UserManagementController;
use App\Http\Controllers\TerminalController;
use App\Http\Controllers\TicketController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PasswordController;
use App\Http\Controllers\AppearanceController;

// --------------------
// Routes publiques
// --------------------
Route::get('/', function () {
    return Inertia::render('Home');
})->name('home');

Route::get('/about', function () {
    return Inertia::render('About');
})->name('about');

Route::get('/contact', function () {
    return Inertia::render('Contact');
})->name('contact');

// --------------------
// Routes authentifiées - GROUPE PRINCIPAL
// --------------------
Route::middleware(['auth', 'verified'])->group(function () {

    // Route pour récupérer le token CSRF
    Route::get('/csrf-token', function () {
        return response()->json(['token' => csrf_token()]);
    })->name('csrf.token');

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');


    Route::prefix('settings')->name('settings.')->group(function () {

        // Profile
        Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
        Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
        Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

        // Password
        Route::get('/password', [PasswordController::class, 'edit'])->name('password.edit');
        Route::put('/password', [PasswordController::class, 'update'])->name('password.update');

        // Appearance
        Route::get('/appearance', [AppearanceController::class, 'edit'])->name('appearance.edit');
        Route::patch('/appearance', [AppearanceController::class, 'update'])->name('appearance.update');
    });

    // Gestion des serveurs
    Route::resource('servers', ServerController::class);
    Route::delete('/servers/{server}', [ServerController::class, 'destroy'])->name('servers.destroy');
    Route::post('/servers/{server}', [ServerController::class, 'update']);
    Route::post('/servers/test', [ServerController::class, 'test'])->name('servers.test.new');
    Route::post('/servers/{server}/test', [ServerController::class, 'test'])->name('servers.test');

    // // Terminal routes
    // Route::post('/servers/{server}/terminal/connect', [TerminalController::class, 'connect'])->name('terminal.connect');
    // Route::post('/servers/{server}/terminal/execute', [TerminalController::class, 'execute'])->name('terminal.execute');
    // Route::delete('/servers/{server}/terminal/disconnect', [TerminalController::class, 'disconnect'])->name('terminal.disconnect');
    // Route::get('/servers/{server}/terminal/history', [TerminalController::class, 'history'])->name('terminal.history');

    // Gestion des utilisateurs
    Route::get('/users', [UserManagementController::class, 'index'])->name('users.index');
    Route::post('/users', [UserManagementController::class, 'store'])->name('users.store');
    Route::put('/users/{user}', [UserManagementController::class, 'update'])->name('users.update');
    Route::patch('/users/{user}', [UserManagementController::class, 'update'])->name('users.patch');
    Route::delete('/users/{user}', [UserManagementController::class, 'destroy'])->name('users.destroy');

    // Routes support/tickets
    Route::get('/tickets', [TicketController::class, 'index'])->name('tickets.index');
    Route::get('/support', [TicketController::class, 'index'])->name('support.index');
    Route::get('/support/tickets/{ticket}', [TicketController::class, 'show'])->name('support.show');
    Route::post('/support/tickets', [TicketController::class, 'store'])->name('support.store');
    Route::post('/support/tickets/{ticket}/messages', [TicketController::class, 'storeMessage'])->name('support.messages.store');

    // Modification du mot de passe
    Route::put('/settings/password', [NewPasswordController::class, 'update'])->name('password.update');

});

Route::middleware('auth:sanctum')->post('/chatbot', [TicketController::class, 'chatbotResponse']);

Route::middleware(['auth', 'verified'])->group(function () {
    // Terminal routes existantes...
    Route::post('/servers/{server}/terminal/connect', [TerminalController::class, 'connect'])->name('terminal.connect');
    Route::post('/servers/{server}/terminal/execute', [TerminalController::class, 'execute'])->name('terminal.execute');
    Route::get('/servers/{server}/terminal/history', [TerminalController::class, 'history'])->name('terminal.history');

    // Nouvelle route de test
    Route::post('/servers/{server}/terminal/test', [TerminalController::class, 'testConnection'])->name('terminal.test');

    // Route CSRF token
    Route::get('/csrf-token', function () {
        return response()->json(['token' => csrf_token()]);
    });

});


Route::prefix('servers/{server}/terminal')->middleware(['auth', 'csrf'])->group(function () {
    Route::post('/connect', [TerminalController::class, 'connect']);
    Route::post('/execute', [TerminalController::class, 'execute']);
    Route::get('/history', [TerminalController::class, 'history']);
    Route::post('/disconnect', [TerminalController::class, 'disconnect']);
});

Route::get('/csrf-token', function () {
    return response()->json(['token' => csrf_token()]);
});

// --------------------
// Inclusion fichiers settings et auth
// --------------------
require __DIR__.'/settings.php';
require __DIR__.'/auth.php';

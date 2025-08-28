<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Models\Server;
use App\Policies\ServerPolicy;
use Illuminate\Support\Facades\Gate;


class AuthServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
protected $policies = [
    Server::class => ServerPolicy::class,
];

public function register(): void
{
    //
}

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {

    Gate::define('execute-commands', function ($user, $server) {
        return $user->hasPermissionTo('execute-commands');
    });    }
}

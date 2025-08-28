<?php
namespace App\Policies;

use App\Models\User;

class ServerPolicy
{
    public function manageServers(User $user)
    {
        return $user->role === 'admin_system';
    }

    public function executeCommands(User $user)
    {
        return $user->role === 'admin_system';
    }

    public function viewHistory(User $user)
    {
        return in_array($user->role, ['admin_system','support']);
    }
}


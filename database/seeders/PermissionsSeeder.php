<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Spatie\Permission\Models\Role;

class PermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Créer les rôles sans permissions
        $systemAdminRole = Role::firstOrCreate(['name' => 'system_admin']);
        $techSupportRole = Role::firstOrCreate(['name' => 'tech_support']);

        $this->command->info('Rôles "system_admin" et "tech_support" créés avec succès !');

        // Optionnel: assigner un rôle à un utilisateur existant
        // $user = User::first();
        // if ($user && !$user->hasAnyRole(['system_admin', 'tech_support'])) {
        //     $user->assignRole('system_admin'); // ou 'tech_support' selon le besoin
        //     $this->command->info("Rôle 'system_admin' assigné à {$user->email}");
        // }
    }
}

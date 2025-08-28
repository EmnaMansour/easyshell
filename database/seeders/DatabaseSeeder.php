<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();
 $systemAdminRole = Role::firstOrCreate(['name' => 'system_admin']);
        $techSupportRole = Role::firstOrCreate(['name' => 'tech_support']);

        $this->command->info('Rôles "system_admin" et "tech_support" créés avec succès !');

        // User::factory()->create([
        //     'name' => 'Test User',
        //     'email' => 'test@example.com',
        // ]);
    }
}

<?php

namespace Database\Seeders;

use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Models\User;
use Illuminate\Database\Seeder;

class TicketSeeder extends Seeder
{
    public function run(): void
    {
        $users = User::all();

        if ($users->isEmpty()) {
            return;
        }

        Ticket::factory(10)
            ->create([
                'user_id' => $users->random()->id
            ])
            ->each(function ($ticket) use ($users) {
                // Ajouter quelques messages à chaque ticket
                TicketMessage::factory(rand(1, 5))->create([
                    'ticket_id' => $ticket->id,
                    'user_id' => $users->random()->id,
                    'is_admin' => $this->faker->boolean(30) // 30% de chance d'être un admin
                ]);
            });
    }
}

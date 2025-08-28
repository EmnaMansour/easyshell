<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateActivitiesTable extends Migration
{
    public function up()
    {
        Schema::create('activities', function (Blueprint $table) {
            $table->id();
            $table->string('type'); // 'server_status', 'user_registration', 'ticket_resolved', etc.
            $table->text('message');
            $table->string('icon')->nullable();
            $table->json('data')->nullable(); // Données supplémentaires
            $table->unsignedBigInteger('user_id')->nullable();
            $table->unsignedBigInteger('related_id')->nullable(); // ID du server, ticket, etc.
            $table->string('related_type')->nullable(); // 'App\Models\Server', etc.
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('set null');
            $table->index(['type', 'created_at']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('activities');
    }
}

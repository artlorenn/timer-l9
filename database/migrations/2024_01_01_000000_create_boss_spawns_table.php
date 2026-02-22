<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('boss_spawns', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->dateTime('spawn_at');
            $table->string('duration')->default('00:30:00');
            $table->unsignedSmallInteger('respawn_hours')->nullable();
            $table->boolean('is_world_boss')->default(false);
            $table->boolean('is_fixed')->default(false);
            $table->string('location')->nullable();
            $table->timestamp('updated_by_admin_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('boss_spawns');
    }
};

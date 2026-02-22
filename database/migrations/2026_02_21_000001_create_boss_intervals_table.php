<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('boss_intervals', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('interval_type'); // e.g. 'hour', 'day', 'weekly', 'custom'
            $table->integer('interval_value')->nullable(); // e.g. 10, 24, 48, etc.
            $table->string('days')->nullable(); // e.g. 'Monday,Thursday'
            $table->string('times')->nullable(); // e.g. '11:30,19:00'
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('boss_intervals');
    }
};

<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Boss;

class BossSeeder extends Seeder
{
    public function run(): void
    {
        $bosses = [
            ['name' => 'Dragon Lord', 'spawn_interval' => 60],
            ['name' => 'Shadow Beast', 'spawn_interval' => 90],
            ['name' => 'Frost Giant', 'spawn_interval' => 120],
            ['name' => 'Fire Elemental', 'spawn_interval' => 45],
            ['name' => 'Storm Bringer', 'spawn_interval' => 75],
        ];

        foreach ($bosses as $boss) {
            Boss::create($boss);
        }
    }
}

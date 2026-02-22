<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Boss;

class BossScheduleSeeder extends Seeder
{
    public function run(): void
    {
        $bosses = [
            ['name' => 'Venatus', 'last_spawn' => '2026-02-21 20:53:00', 'spawn_interval' => 60],
            ['name' => 'Viorent', 'last_spawn' => '2026-02-21 20:54:00', 'spawn_interval' => 60],
            ['name' => 'Chaiflock', 'last_spawn' => '2026-02-21 22:00:00', 'spawn_interval' => 60],
            ['name' => 'Lady Dalia', 'last_spawn' => '2026-02-22 02:47:00', 'spawn_interval' => 60],
            ['name' => 'Ego', 'last_spawn' => '2026-02-22 05:25:00', 'spawn_interval' => 60],
            ['name' => 'Livera', 'last_spawn' => '2026-02-22 14:15:00', 'spawn_interval' => 60],
            ['name' => 'Titore', 'last_spawn' => '2026-02-22 14:19:00', 'spawn_interval' => 60],
            ['name' => 'Undomiel', 'last_spawn' => '2026-02-22 14:19:00', 'spawn_interval' => 60],
            ['name' => 'Araneo', 'last_spawn' => '2026-02-22 14:23:00', 'spawn_interval' => 60],
            ['name' => 'Saphirus', 'last_spawn' => '2026-02-22 17:00:00', 'spawn_interval' => 60],
            ['name' => 'Benji', 'last_spawn' => '2026-02-22 21:00:00', 'spawn_interval' => 60],
            ['name' => 'Baron', 'last_spawn' => '2026-02-22 22:48:00', 'spawn_interval' => 60],
            ['name' => 'Gareth', 'last_spawn' => '2026-02-22 23:03:00', 'spawn_interval' => 60],
            ['name' => 'Shuliar', 'last_spawn' => '2026-02-23 02:49:00', 'spawn_interval' => 60],
            ['name' => 'Larba', 'last_spawn' => '2026-02-23 03:00:00', 'spawn_interval' => 60],
            ['name' => 'Catena', 'last_spawn' => '2026-02-23 03:26:00', 'spawn_interval' => 60],
            ['name' => 'Clemantis', 'last_spawn' => '2026-02-23 11:30:00', 'spawn_interval' => 60],
            ['name' => 'Wannitas', 'last_spawn' => '2026-02-23 14:35:00', 'spawn_interval' => 60],
            ['name' => 'Metus', 'last_spawn' => '2026-02-23 14:39:00', 'spawn_interval' => 60],
            ['name' => 'Duplican', 'last_spawn' => '2026-02-23 14:40:00', 'spawn_interval' => 60],
            ['name' => 'Ordo', 'last_spawn' => '2026-02-23 17:09:00', 'spawn_interval' => 60],
            ['name' => 'Asta', 'last_spawn' => '2026-02-23 17:11:00', 'spawn_interval' => 60],
            ['name' => 'Secreta', 'last_spawn' => '2026-02-23 17:19:00', 'spawn_interval' => 60],
            ['name' => 'Supore', 'last_spawn' => '2026-02-23 17:42:00', 'spawn_interval' => 60],
            ['name' => 'Thymele', 'last_spawn' => '2026-02-23 19:00:00', 'spawn_interval' => 60],
            ['name' => 'Neutro', 'last_spawn' => '2026-02-24 19:00:00', 'spawn_interval' => 60],
            ['name' => 'Auraq', 'last_spawn' => '2026-02-25 21:00:00', 'spawn_interval' => 60],
            ['name' => 'Roderick', 'last_spawn' => '2026-02-27 19:00:00', 'spawn_interval' => 60],
            ['name' => 'Milavy', 'last_spawn' => '2026-02-28 15:00:00', 'spawn_interval' => 60],
            ['name' => 'Ringor', 'last_spawn' => '2026-02-28 17:00:00', 'spawn_interval' => 60],
        ];

        foreach ($bosses as $boss) {
            Boss::updateOrCreate(
                ['name' => $boss['name']],
                ['last_spawn' => $boss['last_spawn']]
            );
        }
    }
}

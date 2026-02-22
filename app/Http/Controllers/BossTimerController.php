<?php

namespace App\Http\Controllers;

use App\Models\BossSpawn;
use Illuminate\Http\Request;

class BossTimerController extends Controller
{
    /**
     * GET /boss-timer
     * Serves the boss timer page.
     * Passes upcoming spawns directly to the view so the page
     * loads with data immediately (no extra fetch needed on first paint).
     */
    public function index()
    {
        $spawns = BossSpawn::where('spawn_at', '>', now())
            ->orderBy('spawn_at')
            ->get()
            ->map(fn($b) => [
                'id'            => $b->id,
                'name'          => $b->name,
                'spawn_at'      => $b->spawn_at->toISOString(),
                'duration'      => $b->duration,
                'respawn_hours' => $b->respawn_hours,
                'is_world_boss' => $b->is_world_boss,
                'is_fixed'      => $b->is_fixed,
                'location'      => $b->location,
            ]);

        return view('boss-timer', [
            'spawns' => $spawns,
        ]);
    }
}
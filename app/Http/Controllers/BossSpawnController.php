<?php
// app/Http/Controllers/BossSpawnController.php

namespace App\Http\Controllers;

use App\Models\BossSpawn;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;

class BossSpawnController extends Controller
{
    // -------------------------------------------------------------------------
    // Boss metadata — respawn hours (null = fixed-schedule, no Kill button)
    // -------------------------------------------------------------------------
    private const RESPAWN_HOURS = [
        'Venatus'          => 10,
        'Viorent'          => 10,
        'Lady Dalia'       => 18,
        'Ego'              => 21,
        'Livera'           => 24,
        'Araneo'           => 24,
        'Undomiel'         => 24,
        'General Aquleus'  => 29,
        'Amentis'          => 29,
        'Baron Braudmore'  => 32,
        'Gareth'           => 32,
        'Shuliar'          => 35,
        'Larba'            => 35,
        'Catena'           => 35,
        'Titore'           => 37,
        'Wannitas'         => 48,
        'Metus'            => 48,
        'Duplican'         => 48,
        'Secreta'          => 62,
        'Ordo'             => 62,
        'Asta'             => 62,
        'Supore'           => 62,
    ];

    private const FIXED_BOSSES = [
        'Clemantis', 'Saphirus', 'Neutro', 'Thymele', 'Milavy', 'Ringor',
        'Roderick', 'Auraq', 'Benji', 'Chaiflock', 'Tumier',
        'Icaruthia', 'Motti', 'Nevaeh',
    ];

    private const WORLD_BOSSES = ['Ratan', 'Parto', 'Nedra'];

    private const LOCATIONS = [
        'Venatus'          => 'Corrupted Basin',
        'Clemantis'        => 'Corrupted Basin',
        'Livera'           => 'Protector Ruins',
        'Undomiel'         => 'Secret Laboratory',
        'Araneo'           => 'Tomb of Tyriosa 1F',
        'General Aquleus'  => 'Tomb of Tyriosa 2F',
        'Milavy'           => 'Tomb of Tyriosa 3F',
        'Baron Braudmore'  => 'Battle Field of Templar',
        'Ringor'           => 'Battle Field of Templar',
        'Amentis'          => 'Land of Glory',
        'Viorent'          => 'Crescent Lake',
        'Saphirus'         => 'Crescent Lake',
        'Thymele'          => 'Twilight Hill',
        'Lady Dalia'       => 'Twilight Hill',
        'Ego'              => 'Ulan Canyon',
        'Neutro'           => 'Desert of the Screaming',
        'Wannitas'         => 'Plateau of Revolution',
        'Metus'            => 'Plateau of Revolution',
        'Duplican'         => 'Plateau of Revolution',
        'Shuliar'          => 'Ruins of War',
        'Larba'            => 'Ruins of War',
        'Asta'             => 'Silvergrass Field',
        'Ordo'             => 'Silvergrass Field',
        'Secreta'          => 'Silvergrass Field',
        'Supore'           => 'Silvergrass Field',
        'Chaiflock'        => 'Silvergrass Field',
        'Benji'            => 'Barbas',
        'Gareth'           => "Deadman's Land District 1F",
        'Titore'           => "Deadman's Land District 2F",
        'Catena'           => "Deadman's Land District 1F",
        'Roderick'         => 'Garbana Underground Waterway 1F',
        'Auraq'            => 'Garbana Underground Waterway 2F',
        'Tumier'           => 'Garbana Underground Waterway 3F',
        'Icaruthia'        => 'Kransia - Central Arena',
        'Motti'            => 'Kransia - Ruined Bastion',
        'Nevaeh'           => 'Kransia - Skyspire Summit',
        'Ratan'            => 'World Boss Area',
        'Parto'            => 'World Boss Area',
        'Nedra'            => 'World Boss Area',
    ];

    // -------------------------------------------------------------------------
    // GET /api/boss-spawns
    // Returns all upcoming spawns for the front-end timer.
    // -------------------------------------------------------------------------
    public function index(): JsonResponse
    {
        $spawns = BossSpawn::upcoming()
            ->orderBy('spawn_at')
            ->get()
            ->map(fn($b) => $b->toFrontend());

        return response()->json($spawns);
    }

    // -------------------------------------------------------------------------
    // POST /api/boss-spawns/parse
    // Admin pastes raw Discord bot text; we parse it here on the server
    // and upsert into the DB. Returns the saved records.
    // -------------------------------------------------------------------------
    public function parse(Request $request): JsonResponse
    {
        $request->validate([
            'raw' => 'required|string|max:20000',
        ]);

        $parsed = $this->parseDiscordText($request->input('raw'));

        if (empty($parsed)) {
            return response()->json(['error' => 'No valid boss schedules found in the text.'], 422);
        }

        $saved = [];
        foreach ($parsed as $entry) {
            $boss = BossSpawn::updateOrCreate(
                ['name' => $entry['name']],
                [
                    'spawn_at'            => $entry['spawn_at'],
                    'duration'            => $entry['duration'],
                    'respawn_hours'       => self::RESPAWN_HOURS[$entry['name']] ?? null,
                    'is_world_boss'       => in_array($entry['name'], self::WORLD_BOSSES),
                    'is_fixed'            => in_array($entry['name'], self::FIXED_BOSSES),
                    'location'            => self::LOCATIONS[$entry['name']] ?? null,
                    'updated_by_admin_at' => now(),
                ]
            );
            $saved[] = $boss->toFrontend();
        }

        return response()->json([
            'message' => count($saved) . ' boss spawn(s) saved.',
            'spawns'  => $saved,
        ]);
    }

    // -------------------------------------------------------------------------
    // POST /api/boss-spawns/kill
    // Mark a boss as killed; calculate next spawn from respawn_hours.
    // -------------------------------------------------------------------------
    public function kill(Request $request): JsonResponse
    {
        $request->validate([
            'name' => 'required|string',
        ]);

        $boss = BossSpawn::where('name', $request->input('name'))->first();

        if (! $boss) {
            return response()->json(['error' => 'Boss not found.'], 404);
        }

        if (! $boss->respawn_hours) {
            return response()->json(['error' => 'This is a fixed-schedule boss and cannot be killed manually.'], 422);
        }

        $boss->update([
            'spawn_at'            => now()->addHours($boss->respawn_hours),
            'updated_by_admin_at' => now(),
        ]);

        return response()->json([
            'message'  => "{$boss->name} killed. Next spawn in {$boss->respawn_hours}h.",
            'spawn'    => $boss->fresh()->toFrontend(),
        ]);
    }

    // -------------------------------------------------------------------------
    // POST /api/boss-spawns/set-time
    // Manually override a boss's next spawn time.
    // -------------------------------------------------------------------------
    public function setTime(Request $request): JsonResponse
    {
        $request->validate([
            'name'     => 'required|string',
            'spawn_at' => 'required|date|after:now',
        ]);

        $boss = BossSpawn::updateOrCreate(
            ['name' => $request->input('name')],
            [
                'spawn_at'            => Carbon::parse($request->input('spawn_at')),
                'respawn_hours'       => self::RESPAWN_HOURS[$request->input('name')] ?? null,
                'is_world_boss'       => in_array($request->input('name'), self::WORLD_BOSSES),
                'is_fixed'            => in_array($request->input('name'), self::FIXED_BOSSES),
                'location'            => self::LOCATIONS[$request->input('name')] ?? null,
                'updated_by_admin_at' => now(),
            ]
        );

        return response()->json([
            'message' => "{$boss->name} spawn time updated.",
            'spawn'   => $boss->toFrontend(),
        ]);
    }

    // -------------------------------------------------------------------------
    // PARSER — converts raw Discord bot text into structured boss data.
    //
    // Supported formats:
    //   Lady Dalia — `2026-02-22 | 02:47 AM` (01:57:21)
    //   :t_rex: Ego — 2026-02-22 | 05:25 AM (04:34:51)
    // -------------------------------------------------------------------------
    private function parseDiscordText(string $raw): array
    {
        $results = [];
        $now     = now();

        // Format 1: Boss — `YYYY-MM-DD | HH:MM AM/PM` (duration)
        $pattern = '/^(.+?)\s+[—\-]+\s+`?(\d{4}-\d{2}-\d{2})\s*\|\s*([0-9]{1,2}:[0-9]{2}\s*(?:AM|PM))`?\s*(?:\(([0-9:]+)\))?/mi';

        if (preg_match_all($pattern, $raw, $matches, PREG_SET_ORDER)) {
            foreach ($matches as $m) {
                $name    = trim(preg_replace('/^:t_rex:\s*/i', '', trim($m[1])));
                $dateStr = trim($m[2]);
                $timeStr = trim($m[3]);
                $dur     = isset($m[4]) && $m[4] ? trim($m[4]) : '00:30:00';

                try {
                    $spawnAt = Carbon::createFromFormat('Y-m-d g:i A', "$dateStr $timeStr");
                } catch (\Exception $e) {
                    continue; // skip malformed lines
                }

                if ($spawnAt->isPast()) continue; // already spawned, skip

                // World boss line — might list multiple names
                $names = array_filter(array_map('trim', preg_split('/[,\/·]+/', $name)));
                foreach ($names as $bossName) {
                    $bossName = $this->normalizeBossName($bossName);
                    if (! $bossName) continue;
                    $results[$bossName] = [
                        'name'     => $bossName,
                        'spawn_at' => $spawnAt,
                        'duration' => $dur,
                    ];
                }
            }
        }

        return array_values($results);
    }

    /**
     * Clean up a boss name — removes emoji prefixes, normalises spacing.
     * Returns null if it looks like junk text (location line, etc).
     */
    private function normalizeBossName(string $raw): ?string
    {
        $name = preg_replace('/:[a-z_]+:\s*/i', '', $raw); // strip :emoji:
        $name = trim($name);

        // Reject obvious non-boss lines (location mappings, headers, blank)
        if (
            str_contains($name, '-')  ||  // "Boss - Location" lines
            str_contains($name, '|')  ||
            strlen($name) < 2         ||
            strlen($name) > 60        ||
            preg_match('/\d{4}/', $name)  // date strings
        ) {
            return null;
        }

        return $name;
    }
}
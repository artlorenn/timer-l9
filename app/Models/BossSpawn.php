<?php
// app/Models/BossSpawn.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BossSpawn extends Model
{
    protected $fillable = [
        'name',
        'spawn_at',
        'duration',
        'respawn_hours',
        'is_world_boss',
        'is_fixed',
        'location',
        'updated_by_admin_at',
    ];

    protected $casts = [
        'spawn_at'            => 'datetime',
        'updated_by_admin_at' => 'datetime',
        'is_world_boss'       => 'boolean',
        'is_fixed'            => 'boolean',
        'respawn_hours'       => 'integer',
    ];

    /**
     * Only return bosses that haven't spawned yet.
     */
    public function scopeUpcoming($query)
    {
        return $query->where('spawn_at', '>', now());
    }

    /**
     * Convert this model to the shape the JS front-end expects.
     */
    public function toFrontend(): array
    {
        return [
            'id'           => $this->id,
            'name'         => $this->name,
            'spawn_at'     => $this->spawn_at->toISOString(),
            'duration'     => $this->duration,
            'respawn_hours'=> $this->respawn_hours,
            'is_world_boss'=> $this->is_world_boss,
            'is_fixed'     => $this->is_fixed,
            'location'     => $this->location,
        ];
    }
}
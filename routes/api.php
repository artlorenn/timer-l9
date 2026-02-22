<?php

use App\Http\Controllers\BossSpawnController;
use Illuminate\Support\Facades\Route;

Route::prefix('boss-spawns')->group(function () {
    Route::get  ('/',         [BossSpawnController::class, 'index']);
    Route::post ('/parse',    [BossSpawnController::class, 'parse']);
    Route::post ('/kill',     [BossSpawnController::class, 'kill']);
    Route::post ('/set-time', [BossSpawnController::class, 'setTime']);
});
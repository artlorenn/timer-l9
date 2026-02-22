<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\BossTimerController;
use App\Http\Controllers\RelicCalculatorController;
use App\Http\Controllers\PotionCalculatorController;

Route::get('/timer', [BossTimerController::class, 'index'])->name('timer');
Route::get('/relic', [RelicCalculatorController::class, 'index'])->name('relic');
Route::get('/potion', [PotionCalculatorController::class, 'index'])->name('potion');
Route::get('/boss-timer', [BossTimerController::class, 'index'])->name('boss-timer');
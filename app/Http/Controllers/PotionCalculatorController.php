<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class PotionCalculatorController extends Controller
{
    public function index()
    {
        return view('potion-calculator');
    }
}
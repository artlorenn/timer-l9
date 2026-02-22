<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class RelicCalculatorController extends Controller
{
    public function index()
    {
        return view('relic-calculator');
    }
}
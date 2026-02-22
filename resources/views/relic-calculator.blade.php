<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Relic Calculator</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script>tailwind.config = { darkMode: 'class' }</script>
  <link rel="stylesheet" href="{{ asset('css/relic-calculator.css') }}">
</head>
<body class="min-h-screen bg-gray-50 dark:bg-neutral-950 text-gray-900 dark:text-gray-100 transition-colors duration-200">
  <div class="max-w-6xl mx-auto px-5 py-8">

    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center gap-3">
        <a href="{{ route('timer') }}" class="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition">&larr; Timer</a>
        <h1 class="text-lg font-semibold tracking-tight">Relic Calculator</h1>
        <span class="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400 leading-none">Beta</span>
        <a href="{{ route('potion') }}" class="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition">Potion Calc &rarr;</a>
      </div>
      <button id="toggle-theme" class="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-800 transition" title="Toggle theme">
        <svg id="icon-sun" class="w-4 h-4 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="5"/>
          <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
        </svg>
        <svg id="icon-moon" class="w-4 h-4 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
        </svg>
      </button>
    </div>

    <!-- Temporal Piece ↔ PHP Rate -->
    <div class="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-4 mb-5">
      <div class="flex flex-wrap items-center gap-3">
        <span class="text-sm font-medium text-gray-500 dark:text-gray-400">Temporal Rate:</span>
        <div class="flex items-center gap-1.5">
          <div class="num-wrap">
            <span class="num-btn minus border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800" data-dir="down">&minus;</span>
            <input id="rate-temporal" type="number" min="1" value="1000"
              class="w-20 h-9 border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 text-base px-1 outline-none transition text-center mono">
            <span class="num-btn plus border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800" data-dir="up">+</span>
          </div>
          <span class="text-sm text-gray-400">=</span>
          <div class="num-wrap">
            <span class="num-btn minus border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800" data-dir="down">&minus;</span>
            <input id="rate-php" type="number" min="0.01" step="0.01" value="25"
              class="w-20 h-9 border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 text-base px-1 outline-none transition text-center mono">
            <span class="num-btn plus border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800" data-dir="up">+</span>
          </div>
          <span class="text-sm text-gray-400">PHP</span>
        </div>
      </div>
    </div>

    <!-- Relic Cards (injected by JS) -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5" id="relic-grid"></div>

    <!-- Grand Total -->
    <div class="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-5 mb-5">
      <div class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">Grand Total (All Relics)</div>
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div>
          <div class="text-sm text-gray-500 dark:text-gray-400 mb-0.5">Temporal Pieces</div>
          <div id="grand-temporal" class="text-3xl font-bold mono">0</div>
        </div>
        <div>
          <div class="text-sm text-gray-500 dark:text-gray-400 mb-0.5">PHP Cost</div>
          <div id="grand-php" class="text-3xl font-bold mono text-emerald-600 dark:text-emerald-400">&#8369;0.00</div>
        </div>
        <div>
          <div class="text-sm text-gray-500 dark:text-gray-400 mb-0.5">Combat Power</div>
          <div id="grand-cp" class="text-3xl font-bold mono text-yellow-600 dark:text-yellow-400">+0</div>
        </div>
        <div>
          <div class="text-sm text-gray-500 dark:text-gray-400 mb-0.5">Total Upgrades</div>
          <div id="grand-upgrades" class="text-3xl font-bold mono">0</div>
        </div>
      </div>
    </div>

    <!-- Cost Breakdown -->
    <div class="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-5 mb-5">
      <div class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wider">Cost Breakdown</div>
      <div id="bar-graph" class="space-y-4"></div>
    </div>

    <!-- Full Cost Reference Table -->
    <details class="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-4">
      <summary class="text-xs font-medium text-gray-500 dark:text-gray-400 cursor-pointer select-none">Full Cost Table (1 &rarr; 100)</summary>
      <div class="mt-3 max-h-[300px] overflow-y-auto thin-scroll">
        <table class="w-full text-xs">
          <thead class="sticky top-0 bg-white dark:bg-neutral-900">
            <tr>
              <th class="text-left px-2 py-1 text-gray-400">Lvl</th>
              <th class="text-right px-2 py-1 text-gray-400">Cost</th>
              <th class="text-left px-2 py-1 text-gray-400 pl-6">Lvl</th>
              <th class="text-right px-2 py-1 text-gray-400">Cost</th>
            </tr>
          </thead>
          <tbody id="full-table-body"></tbody>
        </table>
      </div>
    </details>

  </div>

  <script src="{{ asset('js/relic-calculator.js') }}"></script>
</body>
</html>
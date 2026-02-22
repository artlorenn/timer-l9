<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Potion Calculator</title>

  <!-- Tailwind CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>tailwind.config = { darkMode: 'class' }</script>

  <!-- Custom CSS -->
  <link rel="stylesheet" href="{{ asset('css/potion-calculator.css') }}">
</head>
<body class="min-h-screen bg-gray-50 dark:bg-neutral-950 text-gray-900 dark:text-gray-100 transition-colors duration-200">
  <div class="max-w-6xl mx-auto px-5 py-8">

    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center gap-3">
        <a href="{{ route('timer') }}" class="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition">&larr; Timer</a>
        <h1 class="text-lg font-semibold tracking-tight">Potion Calculator</h1>
        <a href="{{ route('relic') }}" class="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition">Relic Calc &rarr;</a>
      </div>
      <button id="toggle-theme" class="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-800 transition" title="Toggle theme">
        <svg id="icon-sun" class="w-4 h-4 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
        <svg id="icon-moon" class="w-4 h-4 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
      </button>
    </div>

    <!-- Measure your rate -->
    <div class="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-5 mb-5">
      <div class="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">Measure your rate</div>
      <div class="flex items-end gap-3 flex-wrap">
        <div class="flex items-center gap-2">
          <span class="text-sm text-gray-500 dark:text-gray-400">I used</span>
          <div class="num-wrap">
            <span class="num-btn minus bg-gray-50 dark:bg-neutral-800" data-target="pots-used" data-dir="down">&minus;</span>
            <input id="pots-used" type="number" min="1" step="1" value="42" class="w-20 h-10 bg-gray-50 dark:bg-neutral-800 text-lg px-2 outline-none transition text-center mono">
            <span class="num-btn plus bg-gray-50 dark:bg-neutral-800" data-target="pots-used" data-dir="up">+</span>
          </div>
          <span class="text-sm text-gray-500 dark:text-gray-400">pots in</span>
          <div class="num-wrap">
            <span class="num-btn minus bg-gray-50 dark:bg-neutral-800" data-target="time-span" data-dir="down">&minus;</span>
            <input id="time-span" type="number" min="1" step="1" value="6" class="w-20 h-10 bg-gray-50 dark:bg-neutral-800 text-lg px-2 outline-none transition text-center mono">
            <span class="num-btn plus bg-gray-50 dark:bg-neutral-800" data-target="time-span" data-dir="up">+</span>
          </div>
          <span class="text-sm text-gray-500 dark:text-gray-400">minutes</span>
        </div>
        <div class="flex items-center gap-1 ml-auto">
          <span class="text-xs text-gray-400 dark:text-gray-500">Rate:</span>
          <span id="rate-display" class="text-sm font-semibold mono text-violet-500">7.0/min</span>
        </div>
      </div>
    </div>

    <!-- Inventory -->
    <div class="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-5 mb-5">
      <div class="flex items-center gap-3 flex-wrap">
        <span class="text-sm text-gray-500 dark:text-gray-400">I have</span>
        <div class="num-wrap">
          <span class="num-btn minus bg-gray-50 dark:bg-neutral-800" data-target="total-pots" data-dir="down">&minus;</span>
          <input id="total-pots" type="number" min="0" step="10" value="500" class="w-28 h-10 bg-gray-50 dark:bg-neutral-800 text-lg px-2 outline-none transition text-center mono">
          <span class="num-btn plus bg-gray-50 dark:bg-neutral-800" data-target="total-pots" data-dir="up">+</span>
        </div>
        <span class="text-sm text-gray-500 dark:text-gray-400">potions total</span>
      </div>
    </div>

    <!-- Results -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
      <div class="result-card bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-5 text-center">
        <div class="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">Inventory Lasts</div>
        <div id="time-lasts" class="text-3xl font-bold mono text-blue-500">1h 11m</div>
        <div class="text-xs text-gray-400 dark:text-gray-500 mt-1">at current rate</div>
      </div>

      <div class="result-card bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-5 text-center">
        <div class="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">Pots Remaining</div>
        <div id="pots-remaining" class="text-3xl font-bold mono text-emerald-500">208</div>
        <div id="remaining-label" class="text-xs text-gray-400 dark:text-gray-500 mt-1">after session</div>
      </div>

      <div class="result-card bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-5 text-center">
        <div class="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">Session Cost</div>
        <div id="session-cost" class="text-3xl font-bold mono text-amber-500">292</div>
        <div id="session-label" class="text-xs text-gray-400 dark:text-gray-500 mt-1">pots needed</div>
      </div>
    </div>

    <!-- Session duration -->
    <div class="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-4 mb-5">
      <div class="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">Estimate for session of</div>
      <div class="flex flex-wrap gap-2">
        <button class="preset-btn h-8 rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 text-sm text-gray-600 dark:text-gray-300 px-4 hover:bg-gray-100 dark:hover:bg-neutral-700 transition" data-mins="15">15 min</button>
        <button class="preset-btn h-8 rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 text-sm text-gray-600 dark:text-gray-300 px-4 hover:bg-gray-100 dark:hover:bg-neutral-700 transition" data-mins="30">30 min</button>
        <button class="preset-btn h-8 rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 text-sm text-gray-600 dark:text-gray-300 px-4 hover:bg-gray-100 dark:hover:bg-neutral-700 transition" data-mins="60">1 hour</button>
        <button class="preset-btn h-8 rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 text-sm text-gray-600 dark:text-gray-300 px-4 hover:bg-gray-100 dark:hover:bg-neutral-700 transition" data-mins="120">2 hours</button>
        <button class="preset-btn h-8 rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 text-sm text-gray-600 dark:text-gray-300 px-4 hover:bg-gray-100 dark:hover:bg-neutral-700 transition" data-mins="180">3 hours</button>
        <button class="preset-btn h-8 rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 text-sm text-gray-600 dark:text-gray-300 px-4 hover:bg-gray-100 dark:hover:bg-neutral-700 transition" data-mins="360">6 hours</button>
        <div class="flex items-center gap-2 ml-2">
          <span class="text-xs text-gray-400 dark:text-gray-500">or</span>
          <div class="num-wrap">
            <span class="num-btn minus bg-gray-50 dark:bg-neutral-800" data-target="session-mins" data-dir="down" style="width:28px;height:28px;font-size:14px;">&minus;</span>
            <input id="session-mins" type="number" min="1" step="1" value="60" class="w-14 h-7 bg-gray-50 dark:bg-neutral-800 text-sm px-1 outline-none transition text-center mono">
            <span class="num-btn plus bg-gray-50 dark:bg-neutral-800" data-target="session-mins" data-dir="up" style="width:28px;height:28px;font-size:14px;">+</span>
          </div>
          <span class="text-xs text-gray-400 dark:text-gray-500">min</span>
        </div>
      </div>
      <div id="active-preset" class="text-xs text-violet-500 font-medium mt-2 hidden"></div>
    </div>

    <!-- Visual bar -->
    <div class="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-4">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider">Inventory Usage</span>
        <span id="bar-pct" class="text-xs font-semibold mono text-gray-500 dark:text-gray-400">24%</span>
      </div>
      <div class="w-full h-6 bg-gray-100 dark:bg-neutral-800 rounded-full overflow-hidden relative">
        <div id="bar-used" class="bar-fill h-full rounded-full absolute left-0 top-0" style="width: 24%; background: linear-gradient(90deg, #22c55e, #eab308);"></div>
      </div>
      <div class="flex justify-between mt-1.5">
        <span class="text-[11px] text-gray-400 dark:text-gray-500">0</span>
        <span id="bar-total-label" class="text-[11px] text-gray-400 dark:text-gray-500">500 pots</span>
      </div>
    </div>

  </div>

  <!-- Custom JS -->
  <script src="{{ asset('js/potion-calculator.js') }}"></script>
</body>
</html>
{{-- resources/views/boss-timer.blade.php --}}
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <title>MiniCorp — Boss Timer</title>

  {{-- Tailwind CDN (swap to compiled asset when ready) --}}
  <script src="https://cdn.tailwindcss.com"></script>
  <script>tailwind.config = { darkMode: 'class' };</script>

  {{-- Boss Timer stylesheet --}}
  <link rel="stylesheet" href="{{ asset('css/boss-timer.css') }}">

  {{-- Expose config to JS --}}
  <script>
    window._csrfToken = "{{ csrf_token() }}";
    {{-- If you want to move the admin password to .env, uncomment the next line --}}
    {{-- window._adminPass = "{{ config('app.boss_admin_pass', 'boss123') }}"; --}}
  </script>
</head>
<body class="min-h-screen bg-gray-50 dark:bg-neutral-950 text-gray-900 dark:text-gray-100 transition-colors duration-200">

  <div class="max-w-6xl mx-auto px-5 py-8">

    {{-- ===== HEADER ===== --}}
    <div class="flex flex-col gap-2 mb-6">
      <div class="flex items-center justify-between">

        {{-- Left --}}
        <div class="flex items-center gap-3">
          <h1 class="text-lg font-semibold tracking-tight">Boss Timer</h1>
          <span class="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded
                       bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400 leading-none">Beta</span>
          <a href="{{ route('relic') }}"  class="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition">Relic Calc &rarr;</a>
          <a href="{{ route('potion') }}" class="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition">Potion Calc &rarr;</a>
        </div>

        {{-- Right --}}
        <div class="flex items-center gap-3">
          <span class="text-sm font-bold tracking-tight text-gray-800 dark:text-gray-200">MiniCorp</span>
          <span id="status-pill" class="text-xs text-gray-400 dark:text-gray-500">Loading…</span>
          <span id="admin-badge" class="admin-badge hidden">Admin</span>

          {{-- Admin lock --}}
          <button id="toggle-admin"
                  class="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400
                         hover:text-gray-600 dark:hover:text-gray-300
                         hover:bg-gray-100 dark:hover:bg-neutral-800 transition"
                  title="Admin login">
            <svg id="icon-lock"   class="w-4 h-4"        fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
            <svg id="icon-unlock" class="w-4 h-4 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 019.9-1"/></svg>
          </button>

          {{-- Theme --}}
          <button id="toggle-theme"
                  class="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400
                         hover:text-gray-600 dark:hover:text-gray-300
                         hover:bg-gray-100 dark:hover:bg-neutral-800 transition"
                  title="Toggle theme">
            <svg id="icon-sun"  class="w-4 h-4 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
            <svg id="icon-moon" class="w-4 h-4 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
          </button>
        </div>
      </div>

      {{-- Options row (visible to everyone) --}}
      <div class="flex items-center gap-3 text-xs flex-wrap">
        <label for="layout-mode" class="text-gray-500 dark:text-gray-400">Layout:</label>
        <select id="layout-mode" class="h-8 rounded-md border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs px-3">
          <option value="compact">Compact</option>
          <option value="deck">Deck</option>
        </select>

        <label for="alarm-lead" class="ml-4 text-gray-500 dark:text-gray-400">Alarm:</label>
        <select id="alarm-lead" class="h-8 rounded-md border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs px-3">
          <option value="3">3 min</option>
          <option value="5" selected>5 min</option>
          <option value="10">10 min</option>
          <option value="15">15 min</option>
        </select>

        <label for="alarm-volume" class="ml-4 text-gray-500 dark:text-gray-400">Volume:</label>
        <div class="flex items-center gap-1">
          <input id="alarm-volume" type="range" min="0" max="100" value="80" style="width:80px">
          <span id="alarm-volume-label" class="text-gray-500 dark:text-gray-400">80%</span>
        </div>

        <label for="sound-preset" class="ml-4 text-gray-500 dark:text-gray-400">Sound:</label>
        <select id="sound-preset" class="h-8 rounded-md border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs px-3">
          <option value="classic">Classic</option>
          <option value="chimes">Chimes</option>
          <option value="retro">Retro</option>
          <option value="pulse">Pulse</option>
        </select>

        <button id="user-test-alarm"
                class="ml-4 h-8 rounded-md border border-gray-200 dark:border-neutral-700
                       bg-white dark:bg-neutral-900 text-xs text-gray-600 dark:text-gray-300
                       px-3 hover:bg-gray-50 dark:hover:bg-neutral-800 transition">
          Test alarm
        </button>
      </div>
    </div>

    {{-- ===== ADMIN-ONLY SECTION ===== --}}
    {{-- Hidden by JS until admin logs in --}}

    {{-- Discord paste box --}}
    <div class="mb-3 admin-only">
      <p class="text-xs text-gray-500 dark:text-gray-400 mb-1">
        Paste the Discord bot schedule message below, then click <strong>Parse &amp; Save</strong>.
        The schedule will be saved to the database and shared with all users.
      </p>
      <p class="text-xs text-gray-400 dark:text-gray-500 mb-2 font-mono bg-gray-100 dark:bg-neutral-800 rounded px-2 py-1 inline-block">
        Example: Lady Dalia — `2026-02-22 | 02:47 AM` (01:57:21)
      </p>
      <textarea id="input" rows="7"
                placeholder="Lady Dalia — &#96;2026-02-22 | 02:47 AM&#96; (01:57:21)&#10;Ego — &#96;2026-02-22 | 05:25 AM&#96; (04:34:51)&#10;Livera — &#96;2026-02-22 | 02:15 PM&#96; (13:24:48)&#10;..."
                class="w-full rounded-lg border border-gray-200 dark:border-neutral-800
                       bg-white dark:bg-neutral-900 px-3.5 py-3 text-sm leading-relaxed font-mono
                       placeholder:text-gray-300 dark:placeholder:text-gray-700
                       outline-none focus:border-indigo-400 dark:focus:border-indigo-600 transition"></textarea>
    </div>

    {{-- Admin action bar --}}
    <div class="flex flex-wrap items-center gap-2 mb-4 admin-only">

      {{-- PRIMARY: Parse & Save --}}
      <button id="parse"
              class="h-8 rounded-md bg-indigo-600 text-white text-xs font-semibold px-4
                     hover:bg-indigo-700 active:bg-indigo-800 transition disabled:opacity-50">
        Parse &amp; Save
      </button>

      <div class="w-px h-5 bg-gray-200 dark:bg-neutral-700 mx-1"></div>

      <button id="test-alarm"
              class="h-8 rounded-md border border-gray-200 dark:border-neutral-700
                     bg-white dark:bg-neutral-900 text-xs text-gray-600 dark:text-gray-300
                     px-3 hover:bg-gray-50 dark:hover:bg-neutral-800 transition">
        Test alarm
      </button>
      <button id="test-spawn"
              class="h-8 rounded-md border border-gray-200 dark:border-neutral-700
                     bg-white dark:bg-neutral-900 text-xs text-gray-600 dark:text-gray-300
                     px-3 hover:bg-gray-50 dark:hover:bg-neutral-800 transition">
        Test spawn (5s)
      </button>
      <button id="copy-json"
              class="h-8 rounded-md border border-gray-200 dark:border-neutral-700
                     bg-white dark:bg-neutral-900 text-xs text-gray-600 dark:text-gray-300
                     px-3 hover:bg-gray-50 dark:hover:bg-neutral-800 transition">
        Copy JSON
      </button>
      <button id="download-ics"
              class="h-8 rounded-md border border-gray-200 dark:border-neutral-700
                     bg-white dark:bg-neutral-900 text-xs text-gray-600 dark:text-gray-300
                     px-3 hover:bg-gray-50 dark:hover:bg-neutral-800 transition">
        Download ICS
      </button>
      <button id="toggle-layout"
              class="h-8 rounded-md border border-gray-200 dark:border-neutral-700
                     bg-white dark:bg-neutral-900 text-xs text-gray-600 dark:text-gray-300
                     px-3 hover:bg-gray-50 dark:hover:bg-neutral-800 transition">
        Deck
      </button>
      <button id="toggle-timeline"
              class="h-8 rounded-md border border-gray-200 dark:border-neutral-700
                     bg-white dark:bg-neutral-900 text-xs text-gray-600 dark:text-gray-300
                     px-3 hover:bg-gray-50 dark:hover:bg-neutral-800 transition">
        Timeline
      </button>

      {{-- Mute --}}
      <button id="toggle-mute"
              class="mute-btn w-8 h-8 flex items-center justify-center rounded-lg text-gray-400
                     hover:text-gray-600 dark:hover:text-gray-300
                     hover:bg-gray-100 dark:hover:bg-neutral-800 transition">
        <svg id="icon-unmuted" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07"/></svg>
        <svg id="icon-muted" class="hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
      </button>

      <span id="toast" class="ml-auto text-xs text-gray-400 dark:text-gray-500 truncate max-w-[260px]"></span>
    </div>

    {{-- Filter (admin only) --}}
    <div class="filter-bar mb-4 admin-only">
      <input id="boss-filter" type="text" placeholder="Filter bosses…" autocomplete="off">
    </div>

    {{-- ===== TIMELINE ===== --}}
    <div id="timeline-section" class="mb-5 hidden"></div>

    {{-- ===== SUMMARY BAR ===== --}}
    <div id="summary" class="flex flex-wrap gap-2 mb-5"></div>

    {{-- ===== BOSS CARDS ===== --}}
    <div id="sections"></div>

  </div>{{-- /max-w --}}

  {{-- ===== ADMIN LOGIN MODAL ===== --}}
  <div id="admin-modal" class="admin-overlay hidden">
    <div class="admin-modal">
      <h3 class="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">Admin Login</h3>
      <p class="text-xs text-gray-400 dark:text-gray-500 mb-4">Enter the password to manage boss timers.</p>
      <input id="admin-pw" type="password" class="admin-input" placeholder="Password" autocomplete="off">
      <div id="admin-error" class="admin-error">Incorrect password</div>
      <button id="admin-submit" class="admin-submit">Unlock</button>
      <button id="admin-cancel"
              class="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300
                     mt-3 w-full text-center cursor-pointer bg-transparent border-none">
        Cancel
      </button>
    </div>
  </div>

  {{-- ===== SPAWN COUNTDOWN OVERLAY ===== --}}
  <div id="spawn-overlay" class="spawn-overlay">
    <div class="spawn-boss-name" id="spawn-boss-name"></div>
    <div class="spawn-number"   id="spawn-number"></div>
    <div class="spawn-sub"      id="spawn-sub"></div>
  </div>

  {{-- Boss Timer JS --}}
  <script src="{{ asset('js/boss-timer.js') }}"></script>

</body>
</html>
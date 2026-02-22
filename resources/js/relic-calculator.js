/**
 * Relic Calculator — relic-calculator.js
 */

// ── Cost Tables (no DOM needed, safe at top level) ────────────────────────────

const COSTS = [
  0,    // 0 (unused)
  15,   // 1→2
  25,   // 2→3
  36,   // 3→4
  48,   // 4→5
  62,   // 5→6
  78,   // 6→7
  96,   // 7→8
  116,  // 8→9
  138,  // 9→10
  163,  // 10→11
  192,  // 11→12
  225,  // 12→13
  263,  // 13→14
  306,  // 14→15
  355,  // 15→16
  410,  // 16→17
  471,  // 17→18
  539,  // 18→19
  614,  // 19→20
  697,  // 20→21
  790,  // 21→22
  890,  // 22→23
  990,  // 23→24
  1090, // 24→25
  1190, // 25→26
  1340, // 26→27
  1490, // 27→28
  1760, // 28→29
  1964, // 29→30
];
for (let n = 30; n <= 99; n++) {
  COSTS[n] = Math.round((n * n * n - 60 * n * n + 1553 * n - 13074) / 3);
}

const STORM_COSTS = [0,
  5000,5104,5219,5346,5485,5637,5802,5981,6174,6382,
  6610,6860,7134,7434,7762,8120,8510,8934,9394,9892,
  10430,11010,11634,12304,13022,13790,14610,15484,16414,17402,
  18450,19560,20734,21974,23282,24660,26110,27634,29234,30912,
  32670,34510,36434,38444,40542,42730,45010,47384,49854,52422,
  55090,57860,60734,63714,66802,70000,73310,76734,80274,83932,
  87710,91610,95634,99784,104062,108470,113010,117684,122494,127442,
  132530,137760,143134,148654,154322,160140,166110,172234,178514,184952,
  191550,198310,205234,212324,219582,227010,234610,242384,250334,258462,
  266770,275260,283934,292794,301842,311080,320510,330134,339954,
];

// ── Static Data ───────────────────────────────────────────────────────────────

const RELIC_STATS = {
  destruction: [
    'Defense Penetration + 10',
    'Accuracy + 10',
    'Melee Critical Hit Resistance + 10',
    'Damage to Boss Monsters Increase + 2%',
    'Max MP + 20',
  ],
  protection: [
    'Defense Penetration + 10',
    'Evasion + 10',
    'Ranged Critical Hit Resistance + 10',
    'Damage to Elite Monsters Increase + 2%',
    'Max MP + 20',
  ],
  life: [
    'Defense Penetration + 10',
    'Potion Recovery + 3',
    'Magic Critical Hit Resistance + 10',
    'Damage to Normal Monsters Increase + 2%',
    'Max MP + 20',
  ],
  storm: [
    'Basic Attack Damage Received Decrease in PvP + 1%',
    'MP Recovery in Battle + 9',
    'Critical Hit + 10',
    'Potion Recovery + 3',
    'Global Cooldown Decrease + 0.03 sec',
  ],
};

const STAT_CP = {
  'Defense Penetration + 10': 100,
  'Accuracy + 10': 60,
  'Melee Critical Hit Resistance + 10': 20,
  'Ranged Critical Hit Resistance + 10': 20,
  'Magic Critical Hit Resistance + 10': 20,
  'Damage to Boss Monsters Increase + 2%': 40,
  'Damage to Elite Monsters Increase + 2%': 44,
  'Damage to Normal Monsters Increase + 2%': 44,
  'Max MP + 20': 2,
  'Evasion + 10': 40,
  'Potion Recovery + 3': 30,
  'MP Recovery in Battle + 9': 90,
  'Critical Hit + 10': 80,
  'Basic Attack Damage Received Decrease in PvP + 1%': 44,
  'Global Cooldown Decrease + 0.03 sec': 0,
};

const RELICS = [
  { id: 'destruction', name: 'Origin of Destruction', color: 'red'   },
  { id: 'protection',  name: 'Barrier of Protection', color: 'blue'  },
  { id: 'life',        name: 'Crystal of Life',        color: 'green' },
  { id: 'storm',       name: 'Magic Storm',            color: 'amber' },
];

const COLORS = {
  red:   { border: 'border-red-200 dark:border-red-900/40',     accent: 'text-red-600 dark:text-red-400',     bg: 'bg-red-50 dark:bg-red-950/30'    },
  blue:  { border: 'border-blue-200 dark:border-blue-900/40',   accent: 'text-blue-600 dark:text-blue-400',   bg: 'bg-blue-50 dark:bg-blue-950/30'   },
  green: { border: 'border-green-200 dark:border-green-900/40', accent: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-950/30'  },
  amber: { border: 'border-amber-200 dark:border-amber-900/40', accent: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/30'  },
};

const BAR_COLORS = {
  red:   { bar: 'bg-red-500',   hover: 'hover:bg-red-400'   },
  blue:  { bar: 'bg-blue-500',  hover: 'hover:bg-blue-400'  },
  green: { bar: 'bg-green-500', hover: 'hover:bg-green-400' },
  amber: { bar: 'bg-amber-500', hover: 'hover:bg-amber-400' },
};

// ── Pure Helpers ──────────────────────────────────────────────────────────────

function getCost(from, to, relicId) {
  if (from >= to || from < 1 || to > 100) return 0;
  const table = relicId === 'storm' ? STORM_COSTS : COSTS;
  let total = 0;
  for (let n = from; n < to; n++) total += table[n] || 0;
  return total;
}

function getStatMilestones(relicId, from, to) {
  const stats = RELIC_STATS[relicId];
  if (!stats || !stats.length) return [];
  const milestones = [];
  for (let lv = 10; lv <= 100; lv += 2) {
    if (lv > from && lv <= to) {
      const idx = ((lv - 10) / 2) % stats.length;
      milestones.push({ level: lv, stat: stats[idx] });
    }
  }
  return milestones;
}

const fmtPhp = amount =>
  `&#8369;${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// ── DOM-dependent code (all inside DOMContentLoaded) ──────────────────────────

document.addEventListener('DOMContentLoaded', function () {

  // Shorthand after DOM is ready
  const $ = id => document.getElementById(id);

  // ── Theme ──────────────────────────────────────────────────────────────────

  function applyTheme(mode) {
    document.documentElement.classList.toggle('dark', mode === 'dark');
    $('icon-sun').classList.toggle('hidden', mode !== 'dark');
    $('icon-moon').classList.toggle('hidden', mode === 'dark');
    localStorage.setItem('theme', mode);
  }

  applyTheme(
    localStorage.getItem('theme') ||
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  );

  $('toggle-theme').addEventListener('click', function () {
    applyTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark');
  });

  // ── PHP conversion ─────────────────────────────────────────────────────────

  function toPhp(temporal) {
    const rateTemporal = parseFloat($('rate-temporal').value) || 1000;
    const ratePhp      = parseFloat($('rate-php').value)      || 25;
    return temporal * (ratePhp / rateTemporal);
  }

  // ── Stepper HTML ───────────────────────────────────────────────────────────

  function stepperHTML(id, min, max, value) {
    return `<div class="num-wrap w-full">
      <span class="num-btn minus border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800" data-dir="down">&minus;</span>
      <input id="${id}" type="number" min="${min}" max="${max}" value="${value}"
        class="w-full h-9 border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 text-base px-1 outline-none transition text-center mono">
      <span class="num-btn plus border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800" data-dir="up">+</span>
    </div>`;
  }

  // ── Build Relic Cards ──────────────────────────────────────────────────────

  function buildCards() {
    const grid = $('relic-grid');
    for (const relic of RELICS) {
      const c    = COLORS[relic.color];
      const card = document.createElement('div');
      card.className = `bg-white dark:bg-neutral-900 border ${c.border} rounded-xl p-5`;
      card.innerHTML = `
        <div class="text-base font-semibold ${c.accent} mb-3">${relic.name}</div>
        <div class="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label class="block text-sm text-gray-500 dark:text-gray-400 mb-1">Current</label>
            ${stepperHTML(relic.id + '-current', 1, 100, 1)}
          </div>
          <div>
            <label class="block text-sm text-gray-500 dark:text-gray-400 mb-1">Target</label>
            ${stepperHTML(relic.id + '-target', 1, 100, 1)}
          </div>
        </div>
        <div id="${relic.id}-result" class="rounded-lg ${c.bg} p-3 min-h-[60px]">
          <div class="text-sm text-gray-500 dark:text-gray-400">Set levels to calculate</div>
        </div>`;
      grid.appendChild(card);

      document.getElementById(relic.id + '-current').addEventListener('input', recalcAll);
      document.getElementById(relic.id + '-target').addEventListener('input',  recalcAll);
    }
  }

  // ── Milestone HTML ─────────────────────────────────────────────────────────

  function buildMilestonesHTML(milestones, color) {
    if (!milestones.length) return '';
    const c = COLORS[color];

    // Aggregate totals per stat name
    const totals = {};
    for (const m of milestones) {
      const match = m.stat.match(/^(.+?)\s*[+\-]\s*(.+)$/);
      if (!match) continue;
      const name      = match[1].trim();
      const val       = parseFloat(match[2]);
      const isPercent = match[2].includes('%');
      if (!totals[name]) totals[name] = { val: 0, isPercent };
      totals[name].val += val;
    }

    const cpForStat = function (name) {
      return milestones.reduce(function (acc, m) {
        const mm = m.stat.match(/^(.+?)\s*[+\-]/);
        return acc + (mm && mm[1].trim() === name ? (STAT_CP[m.stat] || 0) : 0);
      }, 0);
    };

    const totalRows = Object.entries(totals).map(function ([name, info]) {
      const cp = cpForStat(name);
      return `<div class="flex justify-between text-xs py-0.5">
        <span class="text-gray-600 dark:text-gray-300">${name}</span>
        <span class="flex gap-2">
          <span class="font-semibold ${c.accent}">+ ${info.val}${info.isPercent ? '%' : ''}</span>
          ${cp > 0 ? `<span class="text-yellow-600 dark:text-yellow-400 font-medium">${cp} CP</span>` : ''}
        </span>
      </div>`;
    }).join('');

    const perLevelRows = milestones.map(function (m) {
      return `<div class="flex justify-between text-xs py-0.5">
        <span class="text-gray-500 dark:text-gray-400">Lv. ${m.level}</span>
        <span class="text-gray-600 dark:text-gray-300">${m.stat}</span>
      </div>`;
    }).join('');

    return `<div class="border-t border-gray-200/50 dark:border-neutral-700/50 pt-2 mt-1">
      <div class="text-[10px] uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1.5">Total Stat Gains</div>
      ${totalRows}
      <div class="text-[10px] uppercase tracking-wider text-gray-400 dark:text-gray-500 mt-2 mb-1">Per Level (${milestones.length})</div>
      <div class="max-h-[120px] overflow-y-auto thin-scroll pr-1">${perLevelRows}</div>
    </div>`;
  }

  // ── Main Recalculation ─────────────────────────────────────────────────────

  function recalcAll() {
    let grandTemporal = 0;
    let grandUpgrades = 0;
    let grandCP       = 0;

    for (const relic of RELICS) {
      const from     = parseInt(document.getElementById(relic.id + '-current').value) || 1;
      const to       = parseInt(document.getElementById(relic.id + '-target').value)  || 1;
      const resultEl = document.getElementById(relic.id + '-result');
      const c        = COLORS[relic.color];

      if (from >= to || from < 1 || to > 100) {
        resultEl.innerHTML = `<div class="text-sm text-gray-500 dark:text-gray-400">Set levels to calculate</div>`;
        continue;
      }

      const cost       = getCost(from, to, relic.id);
      const php        = toPhp(cost);
      const upgrades   = to - from;
      const milestones = getStatMilestones(relic.id, from, to);

      grandTemporal += cost;
      grandUpgrades += upgrades;

      if (relic.id === 'destruction') {
        // Custom ATK-based CP for Origin of Destruction
        let atkTotal = 0;
        for (let lvl = from; lvl < to; lvl++) {
          let atk = 3 + Math.floor((lvl - 1) / 5);
          if (lvl % 5 === 0) atk += 1;
          atkTotal += atk;
        }
        const relicCP     = atkTotal * 10;
        const milestoneCP = milestones.reduce((acc, m) => acc + (STAT_CP[m.stat] || 0), 0);
        const totalCP     = relicCP + milestoneCP;
        grandCP += totalCP;

        resultEl.innerHTML = `
          <div class="flex items-baseline justify-between gap-2 mb-2">
            <div>
              <div class="text-xl font-bold mono ${c.accent}">${cost.toLocaleString()}</div>
            </div>
            <div class="text-right">
              <div class="text-base font-semibold mono text-emerald-600 dark:text-emerald-400">${fmtPhp(php)}</div>
              <div class="text-sm font-semibold mono text-yellow-600 dark:text-yellow-400">+${totalCP.toLocaleString()} CP</div>
              <div class="text-xs text-gray-500 dark:text-gray-400">ATK: ${atkTotal}</div>
            </div>
          </div>
          ${buildMilestonesHTML(milestones, relic.color)}`;

      } else {
        const relicCP = milestones.reduce((acc, m) => acc + (STAT_CP[m.stat] || 0), 0);
        grandCP += relicCP;

        resultEl.innerHTML = `
          <div class="flex items-baseline justify-between gap-2 mb-2">
            <div>
              <div class="text-xl font-bold mono ${c.accent}">${cost.toLocaleString()}</div>
            </div>
            <div class="text-right">
              <div class="text-base font-semibold mono text-emerald-600 dark:text-emerald-400">${fmtPhp(php)}</div>
              <div class="text-sm font-semibold mono text-yellow-600 dark:text-yellow-400">
                ${relicCP > 0 ? '+' + relicCP.toLocaleString() + ' CP' : ''}
              </div>
            </div>
          </div>
          ${buildMilestonesHTML(milestones, relic.color)}`;
      }
    }

    // Grand totals
    $('grand-temporal').textContent = grandTemporal.toLocaleString();
    $('grand-php').innerHTML        = fmtPhp(toPhp(grandTemporal));
    $('grand-cp').textContent       = '+' + grandCP.toLocaleString();
    $('grand-upgrades').textContent = grandUpgrades;

    updateBarGraph();
  }

  // ── Bar Graph ──────────────────────────────────────────────────────────────

  function updateBarGraph() {
    const entries = RELICS.map(function (relic) {
      const from = parseInt(document.getElementById(relic.id + '-current').value) || 1;
      const to   = parseInt(document.getElementById(relic.id + '-target').value)  || 1;
      const cost = from < to ? getCost(from, to, relic.id) : 0;
      return { name: relic.name, cost, color: relic.color, from, to };
    });

    const maxVal = Math.max.apply(null, entries.map(e => e.cost).concat([1]));

    $('bar-graph').innerHTML = entries.map(function (e) {
      const bc    = BAR_COLORS[e.color];
      const pct   = (e.cost / maxVal * 100).toFixed(1);
      const php   = toPhp(e.cost);
      const label = e.cost > 0 ? 'Lv ' + e.from + ' \u2192 ' + e.to : 'Not set';

      return `<div>
        <div class="flex items-baseline justify-between mb-1">
          <span class="text-sm font-medium ${COLORS[e.color].accent}">${e.name}</span>
          <span class="text-xs text-gray-500 dark:text-gray-400">${label}</span>
        </div>
        <div class="flex items-center gap-3">
          <div class="flex-1 h-8 rounded-md bg-gray-100 dark:bg-neutral-800 overflow-hidden">
            ${e.cost > 0 ? `<div class="h-full ${bc.bar} ${bc.hover} transition-all rounded-md flex items-center" style="width:${pct}%; min-width:2rem">
              <span class="text-xs mono font-semibold text-white px-2 truncate">${e.cost.toLocaleString()}</span>
            </div>` : ''}
          </div>
          <span class="text-sm mono font-medium text-gray-600 dark:text-gray-300 w-28 text-right shrink-0">
            ${e.cost > 0 ? fmtPhp(php) : '\u2014'}
          </span>
        </div>
      </div>`;
    }).join('');
  }

  // ── Full Reference Table ───────────────────────────────────────────────────

  function buildFullTable() {
    const tbody = $('full-table-body');
    const half  = 50;
    for (let i = 1; i <= half; i++) {
      const j  = i + half;
      const tr = document.createElement('tr');
      tr.className = 'border-t border-gray-50 dark:border-neutral-800/50';
      tr.innerHTML = `
        <td class="px-2 py-0.5 text-gray-500">${i}&rarr;${i + 1}</td>
        <td class="px-2 py-0.5 text-right mono text-gray-600 dark:text-gray-300">${(COSTS[i] || 0).toLocaleString()}</td>
        <td class="px-2 py-0.5 text-gray-500 pl-6">${j <= 99 ? j + '\u2192' + (j + 1) : ''}</td>
        <td class="px-2 py-0.5 text-right mono text-gray-600 dark:text-gray-300">${j <= 99 ? (COSTS[j] || 0).toLocaleString() : ''}</td>`;
      tbody.appendChild(tr);
    }
  }

  // ── Custom Stepper Buttons ─────────────────────────────────────────────────

  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.num-btn');
    if (!btn) return;
    const input = btn.closest('.num-wrap').querySelector('input');
    const step  = parseFloat(input.step) || 1;
    const min   = parseFloat(input.min);
    const max   = parseFloat(input.max);
    let   val   = parseFloat(input.value) || 0;
    val = btn.dataset.dir === 'up' ? val + step : val - step;
    if (!isNaN(max)) val = Math.min(max, val);
    if (!isNaN(min)) val = Math.max(min, val);
    val = Math.round(val * 100) / 100;
    input.value = val;
    input.dispatchEvent(new Event('input'));
  });

  // Clamp typed values on blur
  document.addEventListener('change', function (e) {
    if (e.target.type !== 'number') return;
    const input = e.target;
    const min   = parseFloat(input.min);
    const max   = parseFloat(input.max);
    let   val   = parseFloat(input.value) || 0;
    if (!isNaN(max) && val > max) val = max;
    if (!isNaN(min) && val < min) val = min;
    input.value = Math.round(val * 100) / 100;
    input.dispatchEvent(new Event('input'));
  });

  // ── Rate Listeners ─────────────────────────────────────────────────────────

  $('rate-temporal').addEventListener('input', recalcAll);
  $('rate-php').addEventListener('input', recalcAll);

  // ── Init ───────────────────────────────────────────────────────────────────

  buildCards();
  buildFullTable();
  recalcAll();

}); // end DOMContentLoaded
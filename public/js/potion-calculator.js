const $ = id => document.getElementById(id);

const potsUsedEl   = $('pots-used');
const timeSpanEl   = $('time-span');
const totalPotsEl  = $('total-pots');
const sessionMinsEl = $('session-mins');

const rateEl       = $('rate-display');
const timeLastsEl  = $('time-lasts');
const remainingEl  = $('pots-remaining');
const remainLabel  = $('remaining-label');
const sessionCostEl = $('session-cost');
const sessionLabel = $('session-label');
const barUsedEl    = $('bar-used');
const barPctEl     = $('bar-pct');
const barTotalEl   = $('bar-total-label');
const activePreset = $('active-preset');

function calc() {
  const used = parseFloat(potsUsedEl.value) || 0;
  const span = parseFloat(timeSpanEl.value) || 1;
  const inv  = parseFloat(totalPotsEl.value) || 0;
  const sessMins = parseFloat(sessionMinsEl.value) || 0;

  const rate = used / span;
  rateEl.textContent = rate % 1 === 0 ? `${rate}/min` : `${rate.toFixed(1)}/min`;

  if (rate > 0) {
    const totalMins = inv / rate;
    const h = Math.floor(totalMins / 60);
    const m = Math.floor(totalMins % 60);
    timeLastsEl.textContent = h > 0 ? `${h}h ${m}m` : `${m}m`;
  } else {
    timeLastsEl.textContent = '∞';
  }

  const sessCost = Math.ceil(rate * sessMins);
  const remaining = inv - sessCost;

  sessionCostEl.textContent = sessCost.toLocaleString();
  remainingEl.textContent = remaining.toLocaleString();

  if (remaining < 0) {
    remainingEl.classList.remove('text-emerald-500');
    remainingEl.classList.add('text-rose-500');
    remainLabel.textContent = `short ${Math.abs(remaining).toLocaleString()} pots!`;
    remainLabel.classList.add('text-rose-400');
    remainLabel.classList.remove('text-gray-400');
  } else {
    remainingEl.classList.remove('text-rose-500');
    remainingEl.classList.add('text-emerald-500');
    remainLabel.textContent = `after ${fmtDuration(sessMins)} session`;
    remainLabel.classList.remove('text-rose-400');
    remainLabel.classList.add('text-gray-400');
  }

  sessionLabel.textContent = `for ${fmtDuration(sessMins)}`;

  const pct = inv > 0 ? Math.min(100, (sessCost / inv) * 100) : 0;
  barUsedEl.style.width = pct + '%';
  barPctEl.textContent = Math.round(pct) + '%';
  barTotalEl.textContent = Math.round(inv).toLocaleString() + ' pots';

  if (pct > 99.9) barUsedEl.style.background = 'linear-gradient(90deg, #ef4444, #dc2626)';
  else if (pct > 75) barUsedEl.style.background = 'linear-gradient(90deg, #f59e0b, #ef4444)';
  else if (pct > 50) barUsedEl.style.background = 'linear-gradient(90deg, #eab308, #f59e0b)';
  else barUsedEl.style.background = 'linear-gradient(90deg, #22c55e, #eab308)';
}

function fmtDuration(mins) {
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}

// --- Spinner buttons ---
document.querySelectorAll('.num-btn').forEach(btn => {
  const targetId = btn.dataset.target;
  btn.addEventListener('click', () => {
    const inp = document.getElementById(targetId);
    if (!inp) return;
    const step = parseFloat(inp.step) || 1;
    const min = parseFloat(inp.min);
    const max = parseFloat(inp.max);
    let val = parseFloat(inp.value) || 0;
    if (btn.dataset.dir === 'up') val += step;
    else val -= step;
    if (!isNaN(min)) val = Math.max(min, val);
    if (!isNaN(max)) val = Math.min(max, val);
    inp.value = parseFloat(val.toFixed(2));
    calc();
  });
});

[potsUsedEl, timeSpanEl, totalPotsEl, sessionMinsEl].forEach(el => {
  el.addEventListener('input', calc);
  el.addEventListener('change', () => {
    const min = parseFloat(el.min);
    if (!isNaN(min) && parseFloat(el.value) < min) el.value = min;
    calc();
  });
});

document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    sessionMinsEl.value = btn.dataset.mins;
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('ring-2','ring-violet-400','dark:ring-violet-600'));
    btn.classList.add('ring-2','ring-violet-400','dark:ring-violet-600');
    activePreset.textContent = `Estimating for ${btn.textContent} session`;
    activePreset.classList.remove('hidden');
    calc();
  });
});

sessionMinsEl.addEventListener('input', () => {
  document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('ring-2','ring-violet-400','dark:ring-violet-600'));
  activePreset.classList.add('hidden');
});

// --- Theme toggle ---
const themeBtn = $('toggle-theme');
function applyTheme(mode) {
  document.documentElement.classList.toggle('dark', mode === 'dark');
  $('icon-sun').classList.toggle('hidden', mode !== 'dark');
  $('icon-moon').classList.toggle('hidden', mode === 'dark');
  localStorage.setItem('theme', mode);
}
themeBtn.addEventListener('click', () => {
  applyTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark');
});
applyTheme(localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

// Initial calculation
calc();
/* =============================================
   Boss Timer — boss-timer.js
   Talks to Laravel /api/boss-spawns endpoints.
   ============================================= */
'use strict';

/* ---------- DOM helpers ---------- */
const $ = id => document.getElementById(id);

const inputEl       = $('input');
const parseBtn      = $('parse');
const copyBtn       = $('copy-json');
const icsBtn        = $('download-ics');
const testBtn       = $('test-alarm');
const sectionsEl    = $('sections');
const summaryEl     = $('summary');
const toastEl       = $('toast');
const pillEl        = $('status-pill');
const themeBtn      = $('toggle-theme');
const layoutBtn     = $('toggle-layout');
const adminBtn      = $('toggle-admin');
const adminModal    = $('admin-modal');
const adminPwInput  = $('admin-pw');
const adminSubmit   = $('admin-submit');
const adminCancel   = $('admin-cancel');
const adminError    = $('admin-error');
const adminBadge    = $('admin-badge');
const bossFilter    = $('boss-filter');
const timelineSec   = $('timeline-section');
const muteBtn       = $('toggle-mute');
const timelineBtn   = $('toggle-timeline');

/* ---------- State ---------- */
let eventsState  = [];
let layout       = localStorage.getItem('layout') || 'compact';
let alarmLeadMin = parseInt(localStorage.getItem('alarmLeadMin') || '5', 10);
let tickerId     = null;
let isMuted      = localStorage.getItem('muted') === 'true';
let alarmVolume  = parseInt(localStorage.getItem('alarmVolume') || '80', 10) / 100;
let showTimeline = localStorage.getItem('timeline') === 'true';
let filterText   = '';
let currentPreset = localStorage.getItem('soundPreset') || 'classic';
let isAdmin      = sessionStorage.getItem('isAdmin') === 'true';

const pinnedBosses = new Set(JSON.parse(localStorage.getItem('pinnedBosses') || '[]'));
const triggered    = new Set();
const completed    = new Set();

/* ==========================================
   STATIC BOSS DATA (mirrors controller)
   ========================================== */
const BOSS_LOCATION = {
    'Venatus':'Corrupted Basin','Clemantis':'Corrupted Basin',
    'Livera':'Protector Ruins','Undomiel':'Secret Laboratory',
    'Araneo':'Tomb of Tyriosa 1F','General Aquleus':'Tomb of Tyriosa 2F',
    'Milavy':'Tomb of Tyriosa 3F','Baron Braudmore':'Battle Field of Templar',
    'Ringor':'Battle Field of Templar','Amentis':'Land of Glory',
    'Viorent':'Crescent Lake','Saphirus':'Crescent Lake',
    'Thymele':'Twilight Hill','Lady Dalia':'Twilight Hill',
    'Ego':'Ulan Canyon','Neutro':'Desert of the Screaming',
    'Wannitas':'Plateau of Revolution','Metus':'Plateau of Revolution',
    'Duplican':'Plateau of Revolution','Shuliar':'Ruins of War',
    'Larba':'Ruins of War','Asta':'Silvergrass Field','Ordo':'Silvergrass Field',
    'Secreta':'Silvergrass Field','Supore':'Silvergrass Field',
    'Chaiflock':'Silvergrass Field','Benji':'Barbas',
    'Gareth':"Deadman's Land District 1F",'Titore':"Deadman's Land District 2F",
    'Catena':"Deadman's Land District 1F",'Roderick':'Garbana Underground Waterway 1F',
    'Auraq':'Garbana Underground Waterway 2F','Tumier':'Garbana Underground Waterway 3F',
    'Icaruthia':'Kransia - Central Arena','Motti':'Kransia - Ruined Bastion',
    'Nevaeh':'Kransia - Skyspire Summit',
};

const FIXED_SCHEDULE_BOSSES = new Set([
    'Clemantis','Saphirus','Neutro','Thymele','Milavy','Ringor',
    'Roderick','Auraq','Benji','Chaiflock','Tumier','Icaruthia','Motti','Nevaeh',
]);

const WORLD_BOSSES     = ['Ratan','Parto','Nedra'];
const WORLD_BOSS_HOURS = [11, 19]; // 11 AM and 7 PM

/* ---- Sound presets ---- */
const SOUND_PRESETS = {
    classic:{ beep:{repeats:3,type:'square',  freq:1200,interval:0.5, duration:0.45}, tick:{type:'sine',    freq:880, duration:0.15,gain:0.4},  spawn:{freqs:[1200,1400,1600],type:'square',  interval:0.12,duration:0.25}},
    chimes: { beep:{repeats:3,type:'sine',    freq:900, interval:0.6, duration:0.7 }, tick:{type:'sine',    freq:660, duration:0.18,gain:0.25}, spawn:{freqs:[880,1320,1760], type:'sine',    interval:0.16,duration:0.5 }},
    retro:  { beep:{repeats:3,type:'sawtooth',freq:1000,interval:0.35,duration:0.32}, tick:{type:'square',  freq:740, duration:0.12,gain:0.45}, spawn:{freqs:[1000,1200,1400],type:'sawtooth',interval:0.1, duration:0.28}},
    pulse:  { beep:{repeats:3,type:'sine',    freq:1500,interval:0.4, duration:0.45}, tick:{type:'sine',    freq:1200,duration:0.08,gain:0.35}, spawn:{freqs:[1500,1500,1500],type:'sine',    interval:0.08,duration:0.12}},
};

/* ==========================================
   HELPERS
   ========================================== */
const getBossLocation = name => BOSS_LOCATION[name] ?? '';
const isFixed         = name => FIXED_SCHEDULE_BOSSES.has(name);
const getInitial      = name => name.charAt(0).toUpperCase();
const evId            = ev   => ev.start + '-' + ev.boss;
const isPinned        = name => pinnedBosses.has(name);
const getDisplayName  = ev   => ev.bosses ? ev.bosses.join(', ') : ev.boss;

function fmtCountdown(iso) {
    const d  = Math.max(0, new Date(iso).getTime() - Date.now());
    const hh = Math.floor(d / 3.6e6);
    const mm = Math.floor((d % 3.6e6) / 6e4);
    const ss = Math.floor((d % 6e4) / 1e3);
    return `${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;
}
const fmtTime = iso => new Date(iso).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
const fmtDate = iso => new Date(iso).toLocaleDateString([], {month:'short',day:'numeric'});

function localDateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

const showToast = msg => { toastEl.textContent = msg; };

function setPill(text, variant) {
    pillEl.textContent = text;
    pillEl.className = 'text-xs';
    if (variant === 'positive') pillEl.classList.add('text-emerald-500');
    else if (variant === 'negative') pillEl.classList.add('text-rose-500');
    else pillEl.classList.add('text-gray-400','dark:text-gray-500');
}

function matchesFilter(ev) {
    if (!filterText) return true;
    const q   = filterText.toLowerCase();
    const name = getDisplayName(ev).toLowerCase();
    const loc  = getBossLocation(ev.boss).toLowerCase();
    return name.includes(q) || loc.includes(q);
}

function sortWithPins(items) {
    return [...items].sort((a, b) => {
        const ap = isPinned(a.boss) || (a.bosses?.some(n => isPinned(n)));
        const bp = isPinned(b.boss) || (b.bosses?.some(n => isPinned(n)));
        if (ap && !bp) return -1;
        if (!ap && bp) return  1;
        return new Date(a.start) - new Date(b.start);
    });
}

function getRespawnHours(name) {
    const HOURS = {
        'Venatus':10,'Viorent':10,'Lady Dalia':18,'Ego':21,'Livera':24,'Araneo':24,
        'Undomiel':24,'General Aquleus':29,'Amentis':29,'Baron Braudmore':32,'Gareth':32,
        'Shuliar':35,'Larba':35,'Catena':35,'Titore':37,'Wannitas':48,'Metus':48,
        'Duplican':48,'Secreta':62,'Ordo':62,'Asta':62,'Supore':62,
    };
    return HOURS[name] ?? null;
}

/* ==========================================
   WORLD BOSS / FIXED AUTO-GENERATORS
   (client-side only, not persisted in DB)
   ========================================== */
function generateWorldBossEvents() {
    const events = [], now = Date.now();
    for (let d = 0; d < 2; d++) {
        const base = new Date(now + d * 864e5);
        for (const hour of WORLD_BOSS_HOURS) {
            const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate(), hour, 0, 0);
            if (dt.getTime() <= now) continue;
            events.push({ boss:'World Boss', bosses:[...WORLD_BOSSES], date:dt.toISOString().slice(0,10),
                time:fmtTime(dt.toISOString()), dur:'01:00:00', start:dt.toISOString(), worldBoss:true });
        }
    }
    return events;
}

const FIXED_SCHEDULE_MAP = {
    'Clemantis':[{dow:1,time:'11:30'},{dow:4,time:'19:00'}],
    'Saphirus': [{dow:0,time:'17:00'},{dow:2,time:'11:30'}],
    'Neutro':   [{dow:2,time:'19:00'},{dow:4,time:'11:30'}],
    'Thymele':  [{dow:1,time:'19:00'},{dow:3,time:'11:30'}],
    'Milavy':   [{dow:6,time:'15:00'}],
    'Ringor':   [{dow:6,time:'17:00'}],
    'Roderick': [{dow:5,time:'19:00'}],
    'Auraq':    [{dow:5,time:'22:00'},{dow:3,time:'21:00'}],
    'Benji':    [{dow:0,time:'21:00'}],
    'Chaiflock':[{dow:6,time:'22:00'}],
    'Tumier':   [{dow:0,time:'19:00'}],
    'Icaruthia':[{dow:2,time:'21:00'},{dow:5,time:'21:00'}],
    'Motti':    [{dow:3,time:'19:00'},{dow:6,time:'19:00'}],
    'Nevaeh':   [{dow:0,time:'22:00'}],
};

function generateFixedEvents(daysAhead = 7) {
    const events = [], now = Date.now();
    const today  = new Date();
    const base   = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    for (let d = 0; d < daysAhead; d++) {
        const day = new Date(base.getFullYear(), base.getMonth(), base.getDate() + d);
        const dow = day.getDay();
        for (const [boss, slots] of Object.entries(FIXED_SCHEDULE_MAP)) {
            for (const slot of slots) {
                if (slot.dow !== dow) continue;
                const [hh, mm] = slot.time.split(':').map(Number);
                const dt = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hh, mm, 0);
                if (dt.getTime() <= now) continue;
                events.push({ boss, start:dt.toISOString(), date:dt.toISOString().slice(0,10),
                    time:fmtTime(dt.toISOString()), dur:'00:30:00', worldBoss:false });
            }
        }
    }
    return events;
}

/* ==========================================
   LARAVEL API
   ========================================== */
const CSRF = () => document.querySelector('meta[name="csrf-token"]')?.content
                || window._csrfToken || '';

const API = {
    async get(url) {
        const r = await fetch(url, { headers:{ Accept:'application/json' } });
        if (!r.ok) throw new Error(await r.text());
        return r.json();
    },
    async post(url, body) {
        const r = await fetch(url, {
            method:'POST',
            headers:{ 'Content-Type':'application/json', Accept:'application/json', 'X-CSRF-TOKEN': CSRF() },
            body: JSON.stringify(body),
        });
        if (!r.ok) {
            const err = await r.json().catch(() => ({ error: r.statusText }));
            throw new Error(err.error || r.statusText);
        }
        return r.json();
    },

    /* Load all upcoming spawns from DB */
    async fetchSpawns() {
        return this.get('/api/boss-spawns');
    },

    /* Admin: send raw Discord text to server for parsing + saving */
    async parseAndSave(raw) {
        return this.post('/api/boss-spawns/parse', { raw });
    },

    /* Admin: mark boss killed */
    async killBoss(name) {
        return this.post('/api/boss-spawns/kill', { name });
    },

    /* Admin: manually set spawn time */
    async setSpawnTime(name, spawnAt) {
        return this.post('/api/boss-spawns/set-time', { name, spawn_at: spawnAt });
    },
};

/* Convert DB row → internal event object */
function dbRowToEvent(row) {
    return {
        boss:         row.name,
        bosses:       null,
        start:        new Date(row.spawn_at).toISOString(),
        date:         new Date(row.spawn_at).toISOString().slice(0, 10),
        time:         fmtTime(row.spawn_at),
        dur:          row.duration || '00:30:00',
        worldBoss:    !!row.is_world_boss,
        isFixed:      !!row.is_fixed,
        respawnHours: row.respawn_hours || null,
        location:     row.location || null,
        dbId:         row.id,
    };
}

/* ==========================================
   LOAD + MERGE FROM SERVER
   ========================================== */
async function loadFromServer() {
    try {
        const rows = await API.fetchSpawns();
        if (!rows.length) return;
        const dbEvents = rows.map(dbRowToEvent);
        // DB rows are authoritative — overwrite any local entry for the same boss
        const map = new Map(eventsState.map(e => [e.boss, e]));
        for (const ev of dbEvents) map.set(ev.boss, ev);
        eventsState = [...map.values()].sort((a,b) => new Date(a.start)-new Date(b.start));
        saveLocal();
        render(eventsState);
        showToast(`Loaded ${rows.length} spawn(s) from database`);
    } catch (e) {
        showToast('Could not reach server — showing cached data');
    }
}

/* ==========================================
   LOCAL CACHE
   ========================================== */
function saveLocal() {
    try { localStorage.setItem('eventsState', JSON.stringify(eventsState)); } catch (_) {}
}

function loadLocal() {
    try {
        const raw = localStorage.getItem('eventsState');
        if (!raw) return false;
        const p = JSON.parse(raw);
        if (p?.length) { eventsState = p; eventsState.sort((a,b)=>new Date(a.start)-new Date(b.start)); return true; }
    } catch (_) {}
    return false;
}

/* ==========================================
   BOSS ACTIONS
   ========================================== */
async function killBoss(bossName) {
    const respawnHrs = getRespawnHours(bossName);
    if (!respawnHrs) return showToast('Fixed-schedule boss — use Set time instead');

    // Optimistic update
    const newStart = new Date(Date.now() + respawnHrs * 3600000).toISOString();
    const ev = eventsState.find(e => e.boss === bossName);
    if (ev) { ev.start = newStart; triggered.delete(evId(ev)); }
    else eventsState.push({ boss:bossName, start:newStart, date:newStart.slice(0,10), time:'', dur:'' });
    eventsState.sort((a,b)=>new Date(a.start)-new Date(b.start));
    saveLocal(); render(eventsState);
    showToast(`${bossName} killed — respawns in ${respawnHrs}h`);

    // Persist to DB
    try { await API.killBoss(bossName); }
    catch (e) { showToast(`Saved locally (server error: ${e.message})`); }
}

function manualSetTime(bossName) {
    // Toggle: if input row is already visible, read and save its value
    const existing = document.querySelector(`.manual-row[data-boss="${bossName}"]`);
    if (existing) {
        const inp = existing.querySelector('input');
        const ts  = new Date(inp.value);
        if (!inp.value || isNaN(ts)) { existing.remove(); return showToast('Cancelled'); }
        if (ts <= Date.now()) return showToast('Time must be in the future');

        const ev = eventsState.find(e => e.boss === bossName);
        if (ev) { ev.start = ts.toISOString(); triggered.delete(evId(ev)); }
        else eventsState.push({ boss:bossName, start:ts.toISOString(), date:ts.toISOString().slice(0,10), time:'', dur:'' });
        eventsState.sort((a,b)=>new Date(a.start)-new Date(b.start));
        saveLocal(); render(eventsState);
        showToast(`${bossName} → ${fmtTime(ts.toISOString())}`);

        API.setSpawnTime(bossName, ts.toISOString()).catch(e => showToast(`Server error: ${e.message}`));
        return;
    }
    // Show inline input
    const card = document.querySelector(`.manual-trigger[data-boss="${bossName}"]`)?.closest('.boss-card,.deck-card');
    if (!card) return;
    const row = document.createElement('div');
    row.className = 'manual-row flex items-center gap-1 mt-1';
    row.dataset.boss = bossName;
    row.innerHTML = `<input type="datetime-local" class="manual-time-input" step="60">
                     <button class="set-btn" style="padding:2px 6px;font-size:10px;">OK</button>`;
    card.appendChild(row);
    row.querySelector('button').addEventListener('click', () => manualSetTime(bossName));
}

/* ==========================================
   CARD BUILDERS
   ========================================== */
function urgency(ev) {
    const delta = new Date(ev.start).getTime() - Date.now();
    return { urgent: delta<=5*60000&&delta>0, soon: delta<=15*60000&&delta>0 };
}

function buildCompactCard(ev, label) {
    if (ev.worldBoss || isFixed(ev.boss))
        return buildCompactGroupCard(ev, label, ev.bosses||[ev.boss]);

    const {urgent,soon} = urgency(ev);
    const cdColor = urgent?'text-rose-500':soon?'text-blue-500':'text-gray-600 dark:text-gray-400';
    const ring    = urgent?'ring-1 ring-rose-200 dark:ring-rose-800':soon?'ring-1 ring-blue-200 dark:ring-blue-900':'';
    const dateTag = label==='Later'?`<span class="text-[11px] text-gray-400 dark:text-gray-500">${fmtDate(ev.start)}</span>`:'';
    const killBtn = isAdmin&&getRespawnHours(ev.boss)?`<button class="kill-btn" data-boss="${ev.boss}">Killed</button>`:'';
    const setBtn  = isAdmin&&!isFixed(ev.boss)?`<button class="set-btn manual-trigger" data-boss="${ev.boss}">Set time</button>`:'';

    const card = document.createElement('div');
    card.className=`boss-card flex items-center gap-3 px-3 py-2.5 rounded-lg border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 ${ring}`;
    card.style.position='relative';
    card.innerHTML=`
      <div class="flex items-center gap-3 w-full">
        <div class="boss-img flex items-center justify-center text-xs font-semibold text-gray-500 dark:text-gray-400 flex-shrink-0">${getInitial(ev.boss)}</div>
        <div class="flex-1 min-w-0">
          <div class="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">${ev.boss}</div>
          <div class="text-xs text-gray-400 dark:text-gray-500 mt-0.5">${fmtTime(ev.start)}${getBossLocation(ev.boss)?` · ${getBossLocation(ev.boss)}`:''}</div>
          <span class="countdown-mono tabular-nums text-sm font-semibold ${cdColor}" data-cd="${evId(ev)}">${fmtCountdown(ev.start)}</span>
        </div>
        <div class="flex items-center gap-1.5 ml-2">${dateTag}</div>
        <div class="flex flex-col gap-1.5">${killBtn}${setBtn}</div>
      </div>`;
    card.querySelector('.kill-btn')?.addEventListener('click',()=>killBoss(ev.boss));
    card.querySelector('.manual-trigger')?.addEventListener('click',()=>manualSetTime(ev.boss));
    return card;
}

function buildCompactGroupCard(ev, label, names) {
    const {urgent,soon} = urgency(ev);
    const cdColor = urgent?'text-rose-500':soon?'text-blue-500':'text-gray-600 dark:text-gray-400';
    const ring    = urgent?'ring-1 ring-rose-200 dark:ring-rose-800':soon?'ring-1 ring-blue-200 dark:ring-blue-900':'';
    const dateTag = label==='Later'?`<span class="text-[11px] text-gray-400 dark:text-gray-500">${fmtDate(ev.start)}</span>`:'';
    const title   = names.join(', ');
    const singleLoc = names.length===1?getBossLocation(names[0]):'';

    const card = document.createElement('div');
    card.className=`boss-card flex items-center gap-3 px-3 py-2.5 rounded-lg border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 ${ring}`;
    card.style.position='relative';
    card.innerHTML=`
      <div class="flex items-center gap-3 w-full">
        <div class="boss-img flex items-center justify-center text-xs font-semibold text-gray-500 dark:text-gray-400 flex-shrink-0">${getInitial(names[0])}</div>
        <div class="flex-1 min-w-0">
          <div class="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">${title}</div>
          <div class="text-xs text-gray-400 dark:text-gray-500 mt-0.5">${fmtTime(ev.start)}${singleLoc?` · ${singleLoc}`:''}</div>
          <span class="countdown-mono tabular-nums text-sm font-semibold ${cdColor}" data-cd="${evId(ev)}">${fmtCountdown(ev.start)}</span>
        </div>
        <div class="flex items-center gap-1.5 ml-2">${dateTag}</div>
      </div>`;
    return card;
}

function buildDeckCard(ev, label) {
    if (ev.worldBoss || isFixed(ev.boss))
        return buildDeckGroupCard(ev, label, ev.bosses||[ev.boss]);

    const {urgent,soon} = urgency(ev);
    const cdColor = urgent?'text-rose-500':soon?'text-blue-500':'text-gray-500 dark:text-gray-400';
    const state   = urgent?'urgent':soon?'soon-card':'';
    const dateTag = label==='Later'?`<div class="text-[10px] text-gray-400 dark:text-gray-500">${fmtDate(ev.start)}</div>`:'';
    const killBtn = isAdmin&&getRespawnHours(ev.boss)?`<button class="kill-btn" data-boss="${ev.boss}">Killed</button>`:'';
    const setBtn  = isAdmin&&!isFixed(ev.boss)?`<button class="set-btn manual-trigger" data-boss="${ev.boss}">Set time</button>`:'';

    const card = document.createElement('div');
    card.className=`deck-card ${state}`;
    card.innerHTML=`
      <div class="deck-img flex items-center justify-center text-2xl font-bold text-gray-400 dark:text-gray-500">${getInitial(ev.boss)}</div>
      <div class="text-sm font-semibold text-gray-900 dark:text-gray-100 text-center leading-tight truncate w-full px-1">${ev.boss}</div>
      ${getBossLocation(ev.boss)?`<div class="text-[12px] text-gray-400 dark:text-gray-500 text-center">${getBossLocation(ev.boss)}</div>`:''}
      ${dateTag}
      <div class="text-xs text-gray-400 dark:text-gray-500">${fmtTime(ev.start)}</div>
      <div class="countdown-mono tabular-nums text-base font-bold ${cdColor}" data-cd="${evId(ev)}">${fmtCountdown(ev.start)}</div>
      <div class="flex items-center gap-1.5 flex-wrap justify-center">${killBtn}${setBtn}</div>`;
    card.querySelector('.kill-btn')?.addEventListener('click',()=>killBoss(ev.boss));
    card.querySelector('.manual-trigger')?.addEventListener('click',()=>manualSetTime(ev.boss));
    return card;
}

function buildDeckGroupCard(ev, label, names) {
    const {urgent,soon} = urgency(ev);
    const cdColor = urgent?'text-rose-500':soon?'text-blue-500':'text-gray-500 dark:text-gray-400';
    const state   = urgent?'urgent':soon?'soon-card':'';
    const dateTag = label==='Later'?`<div class="text-[10px] text-gray-400 dark:text-gray-500">${fmtDate(ev.start)}</div>`:'';
    const singleLoc = names.length===1?getBossLocation(names[0]):'';

    const card = document.createElement('div');
    card.className=`deck-card ${state}`;
    card.innerHTML=`
      <div class="deck-img flex items-center justify-center text-2xl font-bold text-gray-400 dark:text-gray-500">${getInitial(names[0])}</div>
      <div class="text-sm font-semibold text-gray-900 dark:text-gray-100 text-center leading-tight w-full px-1 whitespace-nowrap overflow-hidden text-ellipsis">${names.join(', ')}</div>
      ${singleLoc?`<div class="text-[12px] text-gray-400 dark:text-gray-500 text-center">${singleLoc}</div>`:''}
      ${dateTag}
      <div class="text-xs text-gray-400 dark:text-gray-500">${fmtTime(ev.start)}</div>
      <div class="countdown-mono tabular-nums text-base font-bold ${cdColor}" data-cd="${evId(ev)}">${fmtCountdown(ev.start)}</div>`;
    return card;
}

/* ==========================================
   RENDER
   ========================================== */
function render(events) {
    sectionsEl.innerHTML=''; summaryEl.innerHTML='';
    if (!events.length) { setPill('No events','negative'); return; }

    const filtered = events.filter(matchesFilter);
    if (!filtered.length) { setPill('No matches','negative'); renderTimeline(events); return; }

    const todayKey = localDateKey(new Date());
    const tmrwKey  = localDateKey(new Date(Date.now()+864e5));
    const buckets  = {Today:[],Tomorrow:[],Later:[]};
    for (const ev of filtered) {
        const k = localDateKey(new Date(ev.start));
        if (k===todayKey) buckets.Today.push(ev);
        else if (k===tmrwKey) buckets.Tomorrow.push(ev);
        else buckets.Later.push(ev);
    }

    for (const [label, unsorted] of Object.entries(buckets)) {
        const items = sortWithPins(unsorted);
        if (!items.length) continue;
        const section = document.createElement('div');
        section.className='mb-5';
        const header  = document.createElement('div');
        header.className='flex items-baseline justify-between mb-2 px-1';
        header.innerHTML=`<span class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">${label}</span><span class="text-xs text-gray-400 dark:text-gray-600">${items.length}</span>`;
        section.appendChild(header);

        if (layout==='deck') {
            const scroll = document.createElement('div');
            scroll.className='deck-scroll';
            items.forEach(ev=>scroll.appendChild(buildDeckCard(ev,label)));
            section.appendChild(scroll);
        } else {
            const grid = document.createElement('div');
            grid.className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3';
            items.forEach(ev=>grid.appendChild(buildCompactCard(ev,label)));
            section.appendChild(grid);
        }
        sectionsEl.appendChild(section);
    }

    const upcoming = events.filter(ev=>new Date(ev.start)>Date.now());
    const next     = upcoming[0]||null;
    summaryEl.innerHTML=`
      <span class="text-xs text-gray-400 dark:text-gray-500">${filtered.length} event${filtered.length===1?'':'s'}${filterText?' (filtered)':''}</span>
      ${next?`<span class="text-xs text-gray-400 dark:text-gray-500">· Next: <span class="text-gray-600 dark:text-gray-300 font-medium">${getDisplayName(next)}</span> in ${fmtCountdown(next.start)}</span>`:''}`;
    setPill(filtered.length+' active','positive');
    renderTimeline(events);
}

/* ==========================================
   TIMELINE
   ========================================== */
function renderTimeline(events) {
    timelineSec.innerHTML='';
    if (!showTimeline||!events.length) { timelineSec.classList.add('hidden'); return; }
    timelineSec.classList.remove('hidden');
    const now      = Date.now();
    const upcoming = events.filter(ev=>new Date(ev.start)>now);
    if (!upcoming.length) return;
    const startMs  = now;
    const endMs    = Math.max(...upcoming.map(ev=>new Date(ev.start).getTime()));
    if (endMs-startMs<=0) return;

    const header = document.createElement('div');
    header.className='flex items-baseline justify-between mb-2 px-1';
    header.innerHTML=`<span class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Timeline</span>`;
    timelineSec.appendChild(header);
    const wrap = document.createElement('div'); wrap.className='timeline-wrap';
    const bar  = document.createElement('div'); bar.className='timeline-bar'; bar.style.width='100%';
    const nowM = document.createElement('div'); nowM.className='timeline-now'; nowM.style.left='0%'; bar.appendChild(nowM);
    const nowL = document.createElement('div'); nowL.className='timeline-now-label'; nowL.style.left='0%'; nowL.textContent='Now'; bar.appendChild(nowL);

    for (const ev of upcoming) {
        const pct = ((new Date(ev.start).getTime()-startMs)/(endMs-startMs))*100;
        const {urgent,soon} = urgency(ev);
        const name  = getDisplayName(ev);
        const mrkr  = document.createElement('div');
        mrkr.className=`timeline-marker${urgent?' urgent-marker':soon?' soon-marker':''}`;
        mrkr.style.left=pct+'%'; mrkr.textContent=name.charAt(0);
        mrkr.title=`${name} — ${fmtTime(ev.start)} (${fmtCountdown(ev.start)})`; bar.appendChild(mrkr);
        const lbl = document.createElement('div');
        lbl.className='timeline-label'; lbl.style.left=pct+'%';
        lbl.textContent=name.length>10?name.slice(0,9)+'…':name; bar.appendChild(lbl);
    }
    wrap.appendChild(bar); timelineSec.appendChild(wrap);
}

/* ==========================================
   LIVE COUNTDOWNS
   ========================================== */
function updateCountdowns() {
    for (const ev of eventsState) {
        document.querySelectorAll(`[data-cd="${evId(ev)}"]`).forEach(el => {
            el.textContent = fmtCountdown(ev.start);
            const {urgent,soon} = urgency(ev);
            el.classList.remove('text-rose-500','text-blue-500','text-gray-600','text-gray-500');
            el.classList.add(urgent?'text-rose-500':soon?'text-blue-500':'text-gray-600');
            const card = el.closest('.boss-card,.deck-card');
            if (card) {
                card.classList.remove('ring-1','ring-rose-200','ring-blue-200','urgent','soon-card');
                if (card.classList.contains('deck-card')) { if (urgent) card.classList.add('urgent'); else if (soon) card.classList.add('soon-card'); }
                else { if (urgent) card.classList.add('ring-1','ring-rose-200'); else if (soon) card.classList.add('ring-1','ring-blue-200'); }
            }
        });
    }
    const next = eventsState.find(ev=>new Date(ev.start)>Date.now());
    if (next) summaryEl.innerHTML=`
      <span class="text-xs text-gray-400 dark:text-gray-500">${eventsState.length} event${eventsState.length===1?'':'s'}</span>
      <span class="text-xs text-gray-400 dark:text-gray-500">· Next: <span class="text-gray-600 dark:text-gray-300 font-medium">${getDisplayName(next)}</span> in ${fmtCountdown(next.start)}</span>`;
}

/* ==========================================
   SOUND
   ========================================== */
const ensureNotif = () => {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') Notification.requestPermission();
};

function playBeep() {
    if (isMuted) return;
    try {
        const cfg = SOUND_PRESETS[currentPreset]?.beep||SOUND_PRESETS.classic.beep;
        const ctx = new (window.AudioContext||window.webkitAudioContext)();
        for (let i=0;i<(cfg.repeats||3);i++) {
            const osc=ctx.createOscillator(), g=ctx.createGain(), t=ctx.currentTime+i*(cfg.interval||0.5);
            osc.type=cfg.type||'square'; osc.frequency.value=cfg.freq||1200;
            g.gain.setValueAtTime(alarmVolume*(cfg.gain||1),t);
            g.gain.exponentialRampToValueAtTime(0.0001,t+(cfg.duration||0.45));
            osc.connect(g).connect(ctx.destination); osc.start(t); osc.stop(t+(cfg.duration||0.45));
        }
    } catch(_){}
}

function playTick() {
    if (isMuted) return;
    try {
        const cfg=SOUND_PRESETS[currentPreset]?.tick||SOUND_PRESETS.classic.tick;
        const ctx=new (window.AudioContext||window.webkitAudioContext)();
        const osc=ctx.createOscillator(), g=ctx.createGain();
        osc.type=cfg.type||'sine'; osc.frequency.value=cfg.freq||880;
        g.gain.setValueAtTime((cfg.gain||0.4)*alarmVolume,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+(cfg.duration||0.15));
        osc.connect(g).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime+(cfg.duration||0.2));
    } catch(_){}
}

function playSpawn() {
    if (isMuted) return;
    try {
        const cfg=SOUND_PRESETS[currentPreset]?.spawn||SOUND_PRESETS.classic.spawn;
        const ctx=new (window.AudioContext||window.webkitAudioContext)();
        (cfg.freqs||[1200,1400,1600]).forEach((f,i)=>{
            const osc=ctx.createOscillator(), g=ctx.createGain(), t=ctx.currentTime+i*(cfg.interval||0.12);
            osc.type=cfg.type||'square'; osc.frequency.value=f;
            g.gain.setValueAtTime(alarmVolume*(cfg.gain||1),t);
            g.gain.exponentialRampToValueAtTime(0.001,t+(cfg.duration||0.25));
            osc.connect(g).connect(ctx.destination); osc.start(t); osc.stop(t+(cfg.duration||0.3));
        });
    } catch(_){}
}

/* ==========================================
   ALARMS + SPAWN OVERLAY
   ========================================== */
function checkAlarms() {
    const now=Date.now();
    for (const ev of eventsState) {
        const id=evId(ev); if (triggered.has(id)) continue;
        const delta=new Date(ev.start).getTime()-now;
        if (delta<=alarmLeadMin*60000&&delta>0) {
            triggered.add(id);
            const name=getDisplayName(ev), msg=`${name} in ${alarmLeadMin} min`;
            showToast(msg); setPill('Alarm: '+name,'negative'); playBeep();
            if (Notification.permission==='granted') new Notification('Boss Timer',{body:msg});
        }
    }
    checkSpawnOverlay();
}

let spawnCountdownActive=null, spawnedEvent=null, lastSpawnSec=-1;
const spawnOverlay=  $('spawn-overlay');
const spawnNameEl =  $('spawn-boss-name');
const spawnSubEl  =  $('spawn-sub');

function checkSpawnOverlay() {
    const now=Date.now();
    let nearest=null, nearestD=Infinity;
    for (const ev of eventsState) {
        const d=new Date(ev.start).getTime()-now;
        if (d>-3000&&d<6000&&Math.abs(d)<nearestD) { nearest=ev; nearestD=Math.abs(d); }
    }
    if (!nearest&&spawnedEvent) {
        const el=now-new Date(spawnedEvent.start).getTime();
        if (el<3000) nearest=spawnedEvent;
        else { spawnOverlay.classList.remove('active'); spawnedEvent=spawnCountdownActive=null; lastSpawnSec=-1; return; }
    }
    if (!nearest) { if (spawnCountdownActive) { spawnOverlay.classList.remove('active'); spawnCountdownActive=null; lastSpawnSec=-1; } return; }

    const delta=new Date(nearest.start).getTime()-now;
    const sec=Math.ceil(delta/1000);
    const name=getDisplayName(nearest);
    spawnOverlay.classList.add('active'); spawnCountdownActive=nearest; spawnNameEl.textContent=name;

    if (sec<=0) {
        if (lastSpawnSec!==0) {
            spawnedEvent=nearest;
            const numEl=spawnOverlay.querySelector('.spawn-number');
            numEl.className='spawn-number spawned'; numEl.textContent='SPAWNED!';
            spawnSubEl.textContent='Go go go!'; playSpawn(); lastSpawnSec=0;
        }
    } else if (sec!==lastSpawnSec&&sec<=5) {
        const numEl=spawnOverlay.querySelector('.spawn-number');
        const clone=numEl.cloneNode(false); clone.className='spawn-number'; clone.textContent=sec;
        numEl.replaceWith(clone); spawnSubEl.textContent=sec===1?'Get ready!':'Spawning soon...';
        playTick(); lastSpawnSec=sec;
    }
}

function prunePastEvents() {
    const before=eventsState.length;
    eventsState=eventsState.filter(ev=>{
        if (new Date(ev.start).getTime()>Date.now()) return true;
        completed.add(ev.boss); return false;
    });
    if (eventsState.length!==before) { saveLocal(); return true; }
    return false;
}

function startTicker() {
    if (tickerId) clearInterval(tickerId);
    tickerId=setInterval(()=>{
        checkSpawnOverlay();
        if (prunePastEvents()) render(eventsState); else updateCountdowns();
        checkAlarms();
    },1000);
}

/* ==========================================
   ICS EXPORT
   ========================================== */
function toICS(events) {
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Boss Timer//EN'];
    for (const ev of events) {
        const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
        const start=new Date(ev.start).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
        lines.push('BEGIN:VEVENT',`UID:${start}-${ev.boss.replace(/\s+/g,'-')}`,
            `DTSTAMP:${stamp}`,`DTSTART:${start}`,`DTEND:${start}`,`SUMMARY:${ev.boss}`,'END:VEVENT');
    }
    lines.push('END:VCALENDAR'); return lines.join('\r\n');
}

/* ==========================================
   ADMIN
   ========================================== */
const ADMIN_PASS = window._adminPass || 'boss123'; // override via blade

function updateAdminUI() {
    $('icon-lock').classList.toggle('hidden', isAdmin);
    $('icon-unlock').classList.toggle('hidden', !isAdmin);
    adminBadge.classList.toggle('hidden', !isAdmin);
    document.querySelectorAll('.admin-only').forEach(el => el.style.display = isAdmin ? '' : 'none');
}

adminBtn.addEventListener('click', () => {
    if (isAdmin) { isAdmin=false; sessionStorage.removeItem('isAdmin'); updateAdminUI(); render(eventsState); showToast('Logged out'); return; }
    adminModal.classList.remove('hidden'); adminPwInput.value=''; adminError.style.display='none';
    setTimeout(()=>adminPwInput.focus(),100);
});
adminSubmit.addEventListener('click', () => {
    if (adminPwInput.value===ADMIN_PASS) { isAdmin=true; sessionStorage.setItem('isAdmin','true'); adminModal.classList.add('hidden'); updateAdminUI(); render(eventsState); showToast('Admin mode activated'); }
    else { adminError.style.display='block'; adminPwInput.select(); }
});
adminPwInput.addEventListener('keydown',e=>{ if(e.key==='Enter')adminSubmit.click(); if(e.key==='Escape')adminCancel.click(); });
adminCancel.addEventListener('click',()=>adminModal.classList.add('hidden'));

/* ==========================================
   PARSE BUTTON — send raw text to Laravel
   ========================================== */
parseBtn.addEventListener('click', async () => {
    const raw = inputEl.value.trim();
    if (!raw) return showToast('Paste the Discord bot message first');

    parseBtn.disabled=true; parseBtn.textContent='Saving…';
    try {
        const res = await API.parseAndSave(raw);
        showToast(res.message || 'Saved!');
        // Merge returned spawns into local state
        const map = new Map(eventsState.map(e=>[e.boss,e]));
        for (const row of (res.spawns||[])) map.set(row.name, dbRowToEvent(row));
        eventsState=[...map.values()].sort((a,b)=>new Date(a.start)-new Date(b.start));
        saveLocal(); render(eventsState);
        inputEl.value = ''; // clear textarea after success
    } catch (e) {
        showToast(`Error: ${e.message}`);
    } finally {
        parseBtn.disabled=false; parseBtn.textContent='Parse & Save';
    }
    ensureNotif(); startTicker();
});

/* ==========================================
   OTHER BUTTON HANDLERS
   ========================================== */
copyBtn.addEventListener('click', async () => {
    if (!eventsState.length) return showToast('Nothing to copy');
    await navigator.clipboard.writeText(JSON.stringify(eventsState,null,2));
    showToast('Copied to clipboard');
});

icsBtn.addEventListener('click', () => {
    if (!eventsState.length) return showToast('Nothing to export');
    const blob=new Blob([toICS(eventsState)],{type:'text/calendar'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='boss-timers.ics'; a.click(); URL.revokeObjectURL(a.href);
    showToast('Downloaded');
});

testBtn.addEventListener('click',()=>{ ensureNotif(); playBeep(); showToast('Test played'); });

$('user-test-alarm')?.addEventListener('click',()=>{ ensureNotif(); playBeep(); showToast('Test alarm played'); });

$('test-spawn')?.addEventListener('click',()=>{
    const at=new Date(Date.now()+5000);
    eventsState.push({boss:'World Boss',bosses:[...WORLD_BOSSES],date:at.toISOString().slice(0,10),time:fmtTime(at.toISOString()),dur:'01:00:00',start:at.toISOString(),worldBoss:true});
    eventsState.sort((a,b)=>new Date(a.start)-new Date(b.start));
    saveLocal(); render(eventsState); startTicker(); showToast('Test spawn in 5s…');
});

/* Layout */
function setLayout(mode) {
    layout=mode; localStorage.setItem('layout',mode);
    if (layoutBtn) layoutBtn.textContent=mode==='deck'?'Compact':'Deck';
    const sel=$('layout-mode'); if (sel) sel.value=mode;
    if (eventsState.length) render(eventsState);
}
layoutBtn?.addEventListener('click',()=>setLayout(layout==='deck'?'compact':'deck'));
const layoutSel=$('layout-mode');
if (layoutSel) { layoutSel.value=layout; layoutSel.addEventListener('change',()=>setLayout(layoutSel.value)); }
setLayout(layout);

/* Alarm lead */
const alarmLeadSel=$('alarm-lead');
if (alarmLeadSel) { alarmLeadSel.value=String(alarmLeadMin); alarmLeadSel.addEventListener('change',()=>{ alarmLeadMin=parseInt(alarmLeadSel.value,10); localStorage.setItem('alarmLeadMin',String(alarmLeadMin)); }); }

/* Volume */
const volSlider=$('alarm-volume'), volLabel=$('alarm-volume-label');
if (volSlider&&volLabel) {
    volSlider.value=Math.round(alarmVolume*100); volLabel.textContent=Math.round(alarmVolume*100)+'%';
    volSlider.addEventListener('input',()=>{ alarmVolume=parseInt(volSlider.value,10)/100; volLabel.textContent=Math.round(alarmVolume*100)+'%'; localStorage.setItem('alarmVolume',Math.round(alarmVolume*100)); });
}

/* Sound preset */
const presetSel=$('sound-preset');
if (presetSel) { presetSel.value=currentPreset; presetSel.addEventListener('change',()=>{ currentPreset=presetSel.value; localStorage.setItem('soundPreset',currentPreset); showToast('Sound: '+presetSel.options[presetSel.selectedIndex].text); }); }

/* Mute */
function updateMuteUI() { $('icon-unmuted').classList.toggle('hidden',isMuted); $('icon-muted').classList.toggle('hidden',!isMuted); }
muteBtn.addEventListener('click',()=>{ isMuted=!isMuted; localStorage.setItem('muted',isMuted); updateMuteUI(); showToast(isMuted?'Muted':'Unmuted'); });
updateMuteUI();

/* Filter */
bossFilter.addEventListener('input',()=>{ filterText=bossFilter.value.trim(); if (eventsState.length) render(eventsState); });

/* Timeline */
function updateTimelineUI() { if (timelineBtn) timelineBtn.textContent=showTimeline?'Hide Timeline':'Timeline'; if (eventsState.length) render(eventsState); }
timelineBtn?.addEventListener('click',()=>{ showTimeline=!showTimeline; localStorage.setItem('timeline',showTimeline); updateTimelineUI(); });
updateTimelineUI();

/* Theme */
function applyTheme(mode) {
    document.documentElement.classList.toggle('dark',mode==='dark');
    $('icon-sun').classList.toggle('hidden',mode!=='dark');
    $('icon-moon').classList.toggle('hidden',mode==='dark');
    localStorage.setItem('theme',mode);
}
themeBtn.addEventListener('click',()=>applyTheme(document.documentElement.classList.contains('dark')?'light':'dark'));
applyTheme(localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));

/* Mouse-wheel horizontal scroll on deck */
document.addEventListener('wheel',e=>{ const el=e.target.closest?.('.deck-scroll'); if (!el||!e.deltaY) return; el.scrollLeft+=e.deltaY; e.preventDefault(); },{passive:false});

/* PWA */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{});

/* ==========================================
   BOOT
   ========================================== */
(async function boot() {
    updateAdminUI();

    // 1. Show cached data instantly
    if (loadLocal()) { render(eventsState); startTicker(); showToast('Loaded cached schedule'); }

    // 2. Seed world boss + fixed-schedule events that aren't in the DB
    const wb    = generateWorldBossEvents();
    const fixed = generateFixedEvents(7);
    const existing = new Set(eventsState.map(e=>`${e.start}-${e.boss}`));
    for (const ev of [...wb,...fixed]) {
        const id=`${ev.start}-${ev.boss}`;
        if (!existing.has(id)) { eventsState.push(ev); existing.add(id); }
    }
    eventsState.sort((a,b)=>new Date(a.start)-new Date(b.start));
    saveLocal(); render(eventsState); ensureNotif(); startTicker();

    // 3. Fetch authoritative data from Laravel DB (overrides cache)
    await loadFromServer();
})();
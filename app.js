import {
  S, load, save, reset, H, D, now, user, dept, project, milestone, task, handoff, me, first, node, nodeName, nodeHref,
  HANDOFF_LABEL, TASK_LABEL, M_LABEL, hStatus, waitingMs, overdue, problem, downstream, upstream, directIn, directOut, chain, roots,
  delayedByDependency, mStatus, mReasons, pStatus, tCategory, deptHealth, can, sees, visibleDepts, act, classify, sourceOf, evidenceFor,
  insights, metrics, search, words, fmtDate, fmtTime, fmtWhen, fmtRel, dur,
  snap, restore, isSnoozed, actor, feedItem, feed, blockedPeople, workload, todayStart
} from './core.js';
import { aiAvailable, writeBrief, classifyBlockers, askRecords } from './ai.js';

load();
const $root = document.getElementById('root');
const $layer = document.getElementById('layer');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const UI = { brief: { state: 'idle' }, cls: { state: 'idle', out: {} }, ask: {}, ev: new Set(), side: false, chip: {}, anim: true };

/* ---------- icons ---------- */
const ICON = {
  home: '<path d="M4 10.5L12 4l8 6.5V20a1 1 0 01-1 1h-4.5v-6h-5v6H5a1 1 0 01-1-1z"/>',
  feed: '<path d="M5 6h14M5 12h10M5 18h6"/><circle cx="18.5" cy="17.5" r="2.5"/>',
  handoff: '<path d="M4 8.5h14M14.5 5l3.5 3.5-3.5 3.5M20 15.5H6M9.5 12L6 15.5 9.5 19"/>',
  team: '<circle cx="9" cy="8.5" r="3.3"/><path d="M3.5 19.5c0-3.3 2.5-5.6 5.5-5.6s5.5 2.3 5.5 5.6"/><circle cx="17" cy="9.5" r="2.4"/><path d="M16 14.2c2.6.2 4.6 2.3 4.6 5.3"/>',
  brief: '<path d="M6.5 3.5h8l4 4v13h-12z"/><path d="M9.5 11.5h6M9.5 15h6M9.5 8h3"/>',
  chart: '<path d="M5 19.5V12M10 19.5V6M15 19.5v-9M20 19.5V9"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M4.2 7.5l2.1 1.2M17.7 15.3l2.1 1.2M4.2 16.5l2.1-1.2M17.7 8.7l2.1-1.2"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  bell: '<path d="M6.5 16.5v-5a5.5 5.5 0 0111 0v5l1.5 1.5H5z"/><path d="M10 20.5h4"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="M9 5l7 7-7 7"/>', plus: '<path d="M12 5v14M5 12h14"/>', down: '<path d="M6 9l6 6 6-6"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', flag: '<path d="M6 21V4M6 4h11l-2 4 2 4H6"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  refresh: '<path d="M19.5 12a7.5 7.5 0 11-2.2-5.3M19.5 4.5v4h-4"/>', user: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5"/>',
  snooze: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.5M5 4L2.5 6.5M19 4l2.5 2.5"/>', alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.3v.2"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 017 0v3"/>', calendar: '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  done: '<circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.3l2.5 2.5 5-5.3"/>', sync: '<path d="M4.5 12a7.5 7.5 0 0113-5.1M19.5 12a7.5 7.5 0 01-13 5.1M17.5 3.5v3.4h-3.4M6.5 20.5v-3.4h3.4"/>',
  send: '<path d="M4 12l16-7-6 16-3-6.5z"/>', ne: '<path d="M7 17L17 7M9 7h8v8"/>', video: '<rect x="3.5" y="6.5" width="12" height="11" rx="2.5"/><path d="M15.5 10.5l5-3v9l-5-3"/>', link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>'
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
const LOGO = `<svg class="logo" viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="10" fill="#081C2D"/><path d="M8 25a10 10 0 0 1 20 0" fill="none" stroke="#E3E9EC" stroke-width="2.2" stroke-linecap="round"/><path d="M12.5 25a5.5 5.5 0 0 1 11 0" fill="none" stroke="#9AA3A8" stroke-width="2.2" stroke-linecap="round"/><circle cx="24.5" cy="11.5" r="2.6" fill="#C46A7C"/></svg>`;

/* ---------- small pieces ---------- */
const av = (uid, size = 32, ring = '') => { const u = user(uid); return u ? `<img class="av ${ring}" src="${u.avatar}" alt="${esc(u.name)}" title="${esc(u.name)} · ${esc(u.title)}" style="width:${size}px;height:${size}px">` : ''; };
const avs = (ids, size = 26) => `<span class="avstack">${ids.slice(0, 4).map((u) => av(u, size)).join('')}${ids.length > 4 ? `<span class="more" style="width:${size}px;height:${size}px">+${ids.length - 4}</span>` : ''}</span>`;
const who = (uid, sub = true, size = 34) => { const u = user(uid); return u ? `<span class="who">${av(uid, size)}<span><b>${esc(u.name)}</b>${sub ? `<small>${esc(u.title)}</small>` : ''}</span></span>` : '<span class="muted">Unassigned</span>'; };
const TONE = { blocked: 'bad', overdue: 'bad', changes: 'warn', at_risk: 'warn', waiting: 'warn', submitted: 'info', in_progress: 'info', in_review: 'info', accepted: 'good', done: 'good', delivered: 'good', on_track: 'good', late: 'warn', awaiting: 'neutral', todo: 'neutral' };
const st = (status, label) => `<span class="st ${TONE[status] || 'neutral'}"><i></i>${esc(label)}</span>`;
const hSt = (h) => st(hStatus(h), HANDOFF_LABEL[hStatus(h)]);
const tSt = (t) => { const c = tCategory(t); if (c === 'at_risk' && t.status !== 'blocked') return st('at_risk', overdue(t) ? 'Overdue' : 'Held up'); return st(t.status, TASK_LABEL[t.status]); };
const mSt = (m) => st(mStatus(m), M_LABEL[mStatus(m)]);
const nSt = (k) => { const n = node(k); return n.type === 't' ? tSt(n.rec) : n.type === 'h' ? hSt(n.rec) : mSt(n.rec); };
const LEVEL = { high: 'Urgent', medium: 'High', low: 'Normal' };
const lvl = (l) => `<span class="lvl ${l}"><i></i>${LEVEL[l]}</span>`;
const TOOL_C = { Slack: '#611F69', Jira: '#1F5FBF', GitHub: '#24292F', Gmail: '#B3261E', 'Google Sheets': '#1E7D45', WorkRadar: '#081C2D' };
const tool = (name) => { const i = sourceOf(name); const off = i && !i.connected; return `<span class="tool ${off ? 'off' : ''}" title="${off ? `${esc(i.name)} disconnected · last updated ${fmtWhen(i.lastSync)}` : esc(name)}"><i style="background:${TOOL_C[name] || '#9AA3A8'}"></i>${esc(name)}${off ? ' · offline' : ''}</span>`; };
const link = (key, cls = '') => `<a class="rec ${cls}" href="${nodeHref(key)}">${esc(nodeName(key))}</a>`;
const typeName = (key) => ({ t: 'Task', h: 'Handoff', m: 'Milestone', p: 'Project' })[key[0]];
const sel = (name, opts, val, label) => `<label class="sel"><span>${label}</span><span class="sel-box"><select data-filter="${name}">${opts.map(([v, t]) => `<option value="${v}" ${String(v) === String(val) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>${ic('down')}</span></label>`;
const deptOpts = (all = 'All departments') => [['all', all], ...S.departments.filter((d) => visibleDepts().includes(d.id)).map((d) => [d.id, d.name])];
const empty = (title, text, cta = '', icon = '') => `<div class="empty"><h3>${esc(title)}</h3><p>${esc(text)}</p>${cta}</div>`;
const PHOTO = { feed: ['review'], handoffs: ['client'], team: ['lineup'], brief: ['pair'], reports: ['present'], settings: ['award'], notifications: ['pair'], search: ['lineup'], project: ['review'], task: ['review'], handoff: ['client'] };
const pageHead = (title, sub = '', right = '') => { const ph = PHOTO[route().name]; return `<header class="ph ${ph ? 'photo' : ''}"><div class="ph-t"><h1>${esc(title)}</h1>${sub ? `<p>${sub}</p>` : ''}${right ? `<div class="ph-r">${right}</div>` : ''}</div>${ph ? `<img class="ph-img" src="img/team/${ph[0]}.jpg" alt="">` : ''}</header>`; };
const crumbs = (...parts) => `<nav class="crumbs">${parts.map(([h, l], i) => i < parts.length - 1 ? `<a href="${h}">${esc(l)}</a>${ic('chev')}` : `<span>${esc(l)}</span>`).join('')}</nav>`;
const card = (title, body, right = '', cls = '') => `<section class="card ${cls}">${title ? `<div class="card-h"><h2>${title}</h2>${right}</div>` : ''}${body}</section>`;
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
const lastSync = () => Math.max(...S.integrations.filter((i) => i.connected).map((i) => i.lastSync), 0);

/* ---------- routing ---------- */
function route() {
  const raw = location.hash.replace(/^#\/?/, ''); const [path, qs] = raw.split('?');
  const parts = path.split('/').filter(Boolean); const q = Object.fromEntries(new URLSearchParams(qs || ''));
  return { name: parts[0] || 'dashboard', id: parts[1], q };
}
const go = (h) => { if (location.hash === h) render(); else location.hash = h; };
const setQ = (patch) => { const r = route(); const q = { ...r.q, ...patch }; Object.keys(q).forEach((k) => (q[k] === 'all' || q[k] === '') && delete q[k]); const base = location.hash.split('?')[0] || '#/'; const s = new URLSearchParams(q).toString(); location.hash = s ? `${base}?${s}` : base; };

const NAV = [['dashboard', 'Today', '#/', 'home'], ['feed', 'Priority feed', '#/feed', 'feed'], ['handoffs', 'Handoffs', '#/handoffs', 'handoff'], ['team', 'Team', '#/team', 'team'], ['brief', 'AI brief', '#/brief', 'brief'], ['reports', 'Reports', '#/reports', 'chart']];
const SECTION = { task: 'feed', handoff: 'handoffs', project: 'dashboard' };
const WORDMARK = `<span class="wm">WorkRadar<i></i></span>`;
const MARK = `<span class="mark">W<i></i></span>`;

function scheduleBar() {
  const d0 = todayStart(); const from = 8, to = 22; const pct = (ts) => Math.max(0, Math.min(100, ((ts - d0) / H - from) / (to - from) * 100));
  return `<div class="sbar-top"><span class="sbt-l">Your schedule</span><span class="sbt-date">${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</span>
    <div class="sbt-track">${S.schedule.map((x) => `<a class="sbt-ev ${x.end <= now() ? 'past' : ''}" style="left:${pct(x.at)}%" ${x.item ? `href="${nodeHref(x.item)}"` : 'href="#dash-day"'} title="${esc(x.title)} · ${fmtTime(x.at)}">${avs(x.with.slice(0, 2), 24)}<span>${fmtTime(x.at)}</span></a>`).join('')}
      <i class="sbt-now" style="left:${pct(now())}%"><em>${fmtTime(now())}</em></i></div></div>`;
}
function shell(body, r) {
  const active = SECTION[r.name] || r.name; const u = me();
  const unread = S.notifications.filter((n) => n.to === S.me && !n.read).length;
  const off = S.integrations.filter((i) => !i.connected);
  return `<div class="app">
  <header class="top">
    <a class="brand" href="#/"><span class="wm">WorkRadar</span><small>${esc(S.company.name)}</small></a>
    <nav class="nav">${NAV.map(([id, label, href]) => `<a class="${active === id ? 'on' : ''}" href="${href}">${label}</a>`).join('')}</nav>
    <label class="navsel"><select data-act-change="nav" aria-label="Go to">${NAV.map(([id, label, href]) => `<option value="${href}" ${active === id ? 'selected' : ''}>${label}</option>`).join('')}<option value="#/settings">Settings</option></select></label>
    <div class="top-r">
      <form class="gsearch" data-form="gsearch" role="search"><input name="q" placeholder="Search" value="${esc(r.name === 'search' ? r.q.q || '' : '')}" aria-label="Search"></form>
      <a class="upd ${r.name === 'notifications' ? 'on' : ''}" href="#/notifications">Updates${unread ? `<b>${unread}</b>` : ''}</a>
      <button class="upd so" data-act="signout">Sign out</button>
      <a class="me" href="#/settings" title="Settings">${av(u.id, 40)}</a>
    </div>
  </header>
  ${off.length ? `<div class="banner">${off.map((i) => i.name).join(' and ')} ${off.length > 1 ? 'are' : 'is'} disconnected. Items from ${off.length > 1 ? 'these tools' : 'it'} show their last update. <a href="#/settings">Reconnect</a></div>` : ''}
  <main class="page ${UI.anim ? 'anim' : ''}">${body}</main>
</div>`;
}

/* ---------- journey: the simple linear path of a piece of work ---------- */
function journey(key) {
  const pickUp = (k) => { const ins = directIn(k); if (!ins.length) return null; return ins.find((x) => problem(x)) || ins.find((x) => x[0] === 'h') || ins[0]; };
  const pickDown = (k) => { const outs = directOut(k); if (!outs.length) return null; return outs.find((x) => x[0] !== 'm') || outs[0]; };
  const back = []; let k = key; while ((k = pickUp(k)) && back.length < 6) back.unshift(k);
  const fwd = []; k = key; while ((k = pickDown(k)) && fwd.length < 6) { fwd.push(k); if (k[0] === 'm') break; }
  return [...back, key, ...fwd];
}
function stepState(k) {
  const n = node(k);
  if (n.type === 'm') { const s = mStatus(n.rec); return s === 'delivered' || s === 'late' ? 'done' : s === 'at_risk' ? 'risk' : 'todo'; }
  if (n.type === 'h') { const s = hStatus(n.rec); return s === 'accepted' ? 'done' : ['blocked', 'overdue', 'changes'].includes(s) ? 'stuck' : s === 'submitted' ? 'now' : 'todo'; }
  const t = n.rec; return t.status === 'done' ? 'done' : t.status === 'blocked' || overdue(t) ? 'stuck' : delayedByDependency(t) ? 'wait' : t.status === 'todo' ? 'todo' : 'now';
}
const STEP_LABEL = { done: 'Completed', stuck: 'Stuck here', now: 'In progress', wait: 'Waiting', todo: 'Not started', risk: 'At risk' };
function journeyView(key, focus = key) {
  const path = journey(key); const done = path.filter((k) => stepState(k) === 'done').length;
  return `<div class="jr"><div class="jr-h"><span>Step ${Math.min(done + 1, path.length)} of ${path.length}</span></div>
    <ol class="jr-track">${path.map((k, i) => { const n = node(k); const s = stepState(k); const who2 = n.type === 'm' ? null : n.type === 'h' ? actor(n.rec) : n.rec.owner;
      return `<li class="js ${s} ${k === focus ? 'focus' : ''}" style="--i:${i}"><a href="${nodeHref(k)}"><span class="js-dot">${s === 'done' ? ic('check') : i + 1}</span><b>${esc(nodeName(k))}</b><small>${n.type === 'm' ? `Launch · ${fmtDate(n.rec.due)}` : n.type === 'h' ? `Handover to ${esc(dept(n.rec.to).name)}` : esc(dept(n.rec.dept).name)}</small>${who2 ? `<span class="js-who">${av(who2, 22)}${esc(first(who2))}</span>` : ''}<em>${STEP_LABEL[s]}</em></a></li>`; }).join('')}</ol></div>`;
}

/* ---------- cross-team network map ---------- */
const TONE_COL = { bad: '#1F7A63', warn: '#C49A6C', info: '#9AA3A8', good: '#081C2D', neutral: '#C9C1B5' };
function netMap(w = 560, h = 470) {
  const teams = S.departments.filter((d) => visibleDepts().includes(d.id)); const cx = w / 2, cy = h / 2 - 6, R = Math.min(w, h) / 2 - 70;
  const pos = Object.fromEntries(teams.map((d, i) => { const a = -Math.PI / 2 + (i / teams.length) * Math.PI * 2; return [d.id, { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) }]; }));
  const hs = S.handoffs.filter((x) => sees(x) && pos[x.from] && pos[x.to]);
  const links = hs.map((x, i) => { const a = pos[x.from], b = pos[x.to]; const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; const qx = mx + (cx - mx) * 0.55, qy = my + (cy - my) * 0.55; const s = hStatus(x); const t = TONE[s] || 'neutral';
    return `<a href="#/handoff/${x.id}"><path class="nm-link ${t}" d="M${a.x} ${a.y} Q${qx} ${qy} ${b.x} ${b.y}" stroke="${TONE_COL[t]}" style="--i:${i}"><title>${esc(x.deliverable)} · ${HANDOFF_LABEL[s]}</title></path><circle class="nm-pulse" r="4" fill="${TONE_COL[t]}"><animateMotion dur="${3 + i * 0.4}s" repeatCount="indefinite" path="M${a.x} ${a.y} Q${qx} ${qy} ${b.x} ${b.y}"/></circle></a>`; }).join('');
  const nodes = teams.map((d, i) => { const p = pos[d.id]; const c = deptHealth(d.id); const hot = hs.some((x) => (x.from === d.id || x.to === d.id) && ['bad', 'warn'].includes(TONE[hStatus(x)]));
    return `<a href="#/team?dept=${d.id}" class="nm-node" style="--i:${i}"><circle cx="${p.x}" cy="${p.y}" r="36" class="nm-ring ${hot ? 'hot' : ''}"/><clipPath id="cp-${d.id}"><circle cx="${p.x}" cy="${p.y}" r="31"/></clipPath><image href="${user(d.head).avatar}" x="${p.x - 31}" y="${p.y - 31}" width="62" height="62" clip-path="url(#cp-${d.id})" preserveAspectRatio="xMidYMid slice"/><text x="${p.x}" y="${p.y + 54}" text-anchor="middle" class="nm-t">${esc(d.name)}</text><text x="${p.x}" y="${p.y + 70}" text-anchor="middle" class="nm-s">${c.total - c.done} open · ${esc(first(d.head))}</text></a>`; }).join('');
  return `<svg class="netmap" viewBox="0 0 ${w} ${h}" role="img" aria-label="Handoffs between teams">${links}${nodes}</svg>${legend([['k-bad', 'Blocked or overdue'], ['k-warn', 'Waiting or changes requested'], ['k-info', 'In review'], ['k-good', 'Accepted']])}`;
}

/* ---------- product tour and tips ---------- */
const TOUR = [
  { route: '#/', sel: '.nav', title: 'Find your way around', body: 'Today shows your day. Priority feed lists all open work. Handoffs shows work moving between teams. Team, AI brief and Reports go deeper.' },
  { route: '#/', sel: '.sbar-top', title: 'Your schedule at a glance', body: 'Every meeting today sits on this line. The marker shows the time now. Click a meeting to open the work it is about.' },
  { route: '#/', sel: '.pcards', title: 'Who is blocked', body: 'People who cannot move right now and who they are waiting on. Click a person to open the blocked work and follow up.' },
  { route: '#/', sel: '.tcards', title: 'Today’s priorities', body: 'Work ranked by urgency and impact. Change the status here or use Assign, Complete and Defer without leaving the page.' },
  { route: '#/', sel: '.brief2', title: 'Your daily briefing', body: 'The AI assistant reads Slack, Jira, GitHub and Gmail and tells you what needs you. It uses only your team’s records and never acts on its own.' },
  { route: '#/', sel: '.mine', title: 'Your own tasks', body: 'Personal to-dos for today. Tick them off as you go.' },
  { route: '#/handoffs', sel: '.netmap', title: 'How teams hand work over', body: 'Each line is a handover between two teams. Red lines are stuck. Click a line to see who is waiting and for how long.' },
  { route: '#/reports', sel: '.rhero', title: 'Track performance', body: 'See how delivery is trending and where time is being lost. Every figure comes from the records.' }
];
const TIPS = {
  blocked: ['Shows everyone who cannot move and the person they are waiting on.', 'It does not change anyone’s work. Open a card to follow up.'],
  priorities: ['Ranks open work by due date, blockers and what depends on it.', 'It does not decide for you. You choose what to assign, complete or defer.'],
  briefing: ['Summarises what needs you today from your team’s records.', 'It never sends messages or changes work without your approval.'],
  activity: ['Lists every update since midnight including overnight replies from Seattle.', 'It shows only connected tools. Disconnected tools show their last update.'],
  launches: ['Shows how much of each launch is complete.', 'It does not forecast dates. Open a launch to see what is holding it up.'],
  teams: ['Shows open work per team and how much of it is stuck.', 'It does not rate people. It reflects the status of tasks.'],
  network: ['Shows every handover between teams and its state.', 'It does not show work inside a single team.']
};
const hot = () => '';
function showTip(btn) {
  const [does, not] = TIPS[btn.dataset.k]; document.querySelector('.tippop')?.remove();
  const p = document.createElement('div'); p.className = 'tippop'; p.innerHTML = `<p><b>What it does</b>${esc(does)}</p><p><b>What it does not do</b>${esc(not)}</p><button class="tb" data-act="tipclose">Got it</button>`;
  document.body.appendChild(p); const r = btn.getBoundingClientRect(); const pw = 300;
  p.style.left = `${Math.min(window.innerWidth - pw - 12, Math.max(12, r.left + r.width / 2 - pw / 2))}px`; p.style.top = `${r.bottom + window.scrollY + 10}px`;
}
function tourStep(i) {
  UI.tour = i; document.querySelectorAll('.tour-spot,.tour-box').forEach((x) => x.remove());
  if (i == null || i >= TOUR.length) { UI.tour = null; try { localStorage.setItem('wr-toured', '1'); } catch (e) { /* */ } if (i >= TOUR.length) toast('You can replay the guide from the top bar at any time'); return; }
  const st = TOUR[i];
  const place = () => {
    const el = document.querySelector(st.sel); if (!el) return setTimeout(place, 120);
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    setTimeout(() => {
      const r = el.getBoundingClientRect(); const pad = 10;
      const spot = document.createElement('div'); spot.className = 'tour-spot'; Object.assign(spot.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
      const box = document.createElement('div'); box.className = 'tour-box';
      box.innerHTML = `<div class="tb-dots">${TOUR.map((_, k) => `<i class="${k === i ? 'on' : k < i ? 'past' : ''}"></i>`).join('')}</div><h3>${st.title}</h3><p>${st.body}</p><div class="tb-f"><button class="lnk" data-act="tourend">Skip</button><span>${i ? '<button class="tb" data-act="tourback">Back</button>' : ''}<button class="tb dark" data-act="tournext">${i === TOUR.length - 1 ? 'Finish' : 'Next'}</button></span></div>`;
      document.body.append(spot, box);
      const bw = 340; const below = r.bottom + 16 + 190 < window.innerHeight;
      box.style.left = `${Math.min(window.innerWidth - bw - 16, Math.max(16, r.left + r.width / 2 - bw / 2))}px`;
      box.style.top = below ? `${r.bottom + 18}px` : `${Math.max(16, r.top - 18 - box.offsetHeight)}px`;
      box.classList.add(below ? 'down' : 'up');
    }, 420);
  };
  if (location.hash !== st.route && !(st.route === '#/' && (location.hash === '' || location.hash === '#/'))) { location.hash = st.route; setTimeout(place, 250); } else place();
}

/* ---------- day river: Elena's day across Bengaluru and Seattle ---------- */
function dayRiver() {
  const d0 = todayStart(); const pct = (ts) => Math.max(0, Math.min(100, ((ts - d0) / D) * 100));
  const SEA = -13.5 * H; const hrs = [0, 3, 6, 9, 12, 15, 18, 21, 24];
  const lbl = (h) => { const hh = ((h % 24) + 24) % 24; const ap = hh < 12 ? 'AM' : 'PM'; const v = hh % 12 === 0 ? 12 : Math.floor(hh % 12); const m = Math.round((hh % 1) * 60); return `${v}${m ? `:${String(m).padStart(2, '0')}` : ''} ${ap}`; };
  // Seattle working hours 9 AM to 6 PM fall at 10:30 PM to 7:30 AM in Bengaluru
  const band = (a, b) => `<i class="dr-band" style="left:${(a / 24) * 100}%;width:${((b - a) / 24) * 100}%"></i>`;
  const client = S.activity.filter((e) => e.at >= d0 && user(e.actor)?.client);
  const due = [...S.myTasks.filter((t) => t.due >= d0 && t.due < d0 + D).map((t) => ({ at: t.due, title: t.title, href: t.item ? nodeHref(t.item) : '#dash-day', done: t.done, mine: true })),
    ...S.tasks.filter((t) => t.status !== 'done' && t.due >= d0 && t.due < d0 + D && sees(t)).map((t) => ({ at: t.due, title: t.title, href: `#/task/${t.id}`, owner: t.owner }))];
  const bp = blockedPeople();
  const pin = (at, inner, href, tip, cls = '') => `<a class="dr-pin ${cls}" href="${href}" style="left:${pct(at)}%"><span class="dr-tip"><b>${fmtTime(at)}</b>${esc(tip)}</span>${inner}</a>`;
  return `<section class="river">
    <div class="dr-head"><div><h2>Your day across both offices</h2><small>Bengaluru time above · Seattle time below</small></div><div class="dr-key"><span><i class="k-now"></i>Now ${fmtTime(now())}</span></div></div>
    <div class="dr-axis">${hrs.map((h) => `<span style="left:${(h / 24) * 100}%"><b>${lbl(h)}</b><small>${lbl(h - 13.5)}</small></span>`).join('')}</div>
    <div class="dr-body">
      <i class="dr-now" style="left:${pct(now())}%"></i>
      <div class="dr-lane"><span class="dr-ln">Meetings</span>${S.schedule.map((x) => pin(x.at, `${avs(x.with.slice(0, 2), 26)}<em>${fmtTime(x.at)}</em>`, x.item ? nodeHref(x.item) : '#dash-day', `${x.title} · ${x.where}`, x.end <= now() ? 'past' : '')).join('')}</div>
      <div class="dr-lane"><span class="dr-ln">From Cascade</span>${client.map((e) => pin(e.at, `${av(e.actor, 28, 'ring')}<em>${fmtTime(e.at)}</em>`, e.target ? nodeHref(e.target) : '#', e.text, 'client')).join('') || '<small class="dr-none">No client updates yet today</small>'}</div>
      <div class="dr-lane"><span class="dr-ln">Due today</span>${due.map((x) => pin(x.at, `<span class="dr-dia ${x.done ? 'done' : x.at < now() ? 'late' : ''}"></span>`, x.href, `${x.title}${x.mine ? ' · your task' : ` · ${user(x.owner).name}`}`)).join('')}</div>
      <div class="dr-lane tall"><span class="dr-ln">Blocked</span>${bp.slice(0, 4).map((b, i) => { const s = Math.max(d0, b.since); return `<a class="dr-blk ${b.blocked ? 'bad' : 'warn'}" href="${nodeHref(b.key)}" style="left:${pct(s)}%;width:${Math.max(2, pct(now()) - pct(s))}%;top:${8 + i * 30}px" title="${esc(b.reason)}">${av(b.uid, 24)}<span>${esc(first(b.uid))} · ${b.on.length ? `waiting on ${b.on.map(first).join(' and ')}` : 'blocked'}</span></a>`; }).join('')}</div>
    </div>
  </section>`;
}

/* ---------- launch control room ---------- */
function controlRoom() {
  const proj = S.projects.filter(sees).map((p) => { const ms = S.milestones.filter((m) => m.project === p.id && !m.deliveredAt).sort((a, b) => a.due - b.due); const m = ms.find((x) => mStatus(x) === 'at_risk') || ms[0]; return m ? { p, m } : null; }).filter(Boolean)
    .sort((a, b) => (mStatus(b.m) === 'at_risk') - (mStatus(a.m) === 'at_risk') || a.m.due - b.m.due);
  return `<section class="control">${proj.map(({ p, m }, i) => {
    const keys = [...new Set([...S.tasks.filter((t) => t.milestone === m.id).map((t) => `t:${t.id}`), ...upstream(`m:${m.id}`).filter((k) => k[0] === 'h')])];
    const rows = keys.map((k) => ({ k, n: node(k), s: stepState(k) })).sort((a, b) => ['stuck', 'wait', 'now', 'todo', 'done'].indexOf(a.s) - ['stuck', 'wait', 'now', 'todo', 'done'].indexOf(b.s));
    const dn = rows.filter((r) => r.s === 'done').length; const st = mStatus(m); const days = Math.ceil((m.due - now()) / D); const rs = mReasons(m);
    const ins = insights().find((x) => x.id === `i-m:${m.id}`); const rootTask = rs[0] && (node(rs[0]).type === 't' ? node(rs[0]).rec : task(node(rs[0]).rec.task));
    const label = { stuck: 'Blocking', wait: 'Waiting', now: 'In progress', todo: 'Not started', done: 'Completed' };
    return `<article class="cr ${i === 0 ? 'lead' : ''} ${TONE[st]}" style="--i:${i}">
      <div class="cr-top"><div><p class="cr-p">${esc(p.name)}${p.client ? ` · ${esc(p.client)}` : ''}</p><h3>${esc(m.name)}</h3><p class="cr-when">${days <= 0 ? 'Goes live today' : days === 1 ? 'Goes live tomorrow' : `Goes live in ${days} days`} · ${fmtDate(m.due)}</p></div><span class="pillst ${TONE[st]}">${M_LABEL[st]}</span></div>
      <div class="cr-seg">${rows.map((r) => `<i class="sg-${r.s}"></i>`).join('')}</div><p class="cr-prog">${dn} of ${rows.length} pieces of work complete</p>
      <ul class="cr-rows">${rows.slice(0, 4).map((r) => { const who2 = r.n.type === 'h' ? actor(r.n.rec) : r.n.rec.owner; const blk = r.n.type === 't' && r.n.rec.blocker && !r.n.rec.blocker.resolvedAt ? r.n.rec.blocker : null; const wo = blk?.on || who2;
        return `<li class="${r.s}"><a href="${nodeHref(r.k)}">${av(wo, 34)}<span><b>${esc(nodeName(r.k))}</b><small>${esc(user(wo).name)}${user(wo).client ? ' at Cascade' : ''}${r.s === 'stuck' && blk ? ` · ${dur(now() - blk.raisedAt)}` : ''}</small></span><em>${label[r.s]}</em></a></li>`; }).join('')}</ul>
      <div class="cr-next"><small>Next decision</small><p>${esc(ins ? ins.next : 'Keep the current plan. No decision is needed today.')}</p></div>
      <div class="cr-acts">${st === 'at_risk' && rs[0] ? `<button class="tb ${i === 0 ? 'light' : ''}" data-act="m-update" data-key="${rs[0]}">Chase</button>${rootTask?.blocker && !rootTask.blocker.resolvedAt && can('escalate', rootTask) ? `<button class="tb ${i === 0 ? 'light' : ''}" data-act="m-escalate" data-id="${rootTask.id}">Escalate</button>` : ''}` : ''}<a class="tb ${i === 0 ? 'pearl' : 'dark'}" href="#/project/${p.id}">Open launch</a></div>
    </article>`; }).join('')}</section>`;
}

/* ---------- charts ---------- */
function ring(part, total, size = 104, label = '') {
  const r = size / 2 - 9, c = 2 * Math.PI * r, f = total ? part / total : 0;
  return `<svg class="ring" viewBox="0 0 ${size} ${size}" style="width:${size}px;height:${size}px" role="img" aria-label="${label}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="r-bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="r-fg" stroke-dasharray="${c * f} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/><text x="50%" y="50%" dy=".35em" text-anchor="middle">${Math.round(f * 100)}%</text></svg>`;
}
function stackBar(c) {
  const segs = [['done', 'Done'], ['on_track', 'On track'], ['at_risk', 'At risk'], ['blocked', 'Blocked']]; const total = c.total || 1;
  return `<div class="stack" role="img" aria-label="${segs.map(([k, l]) => `${c[k]} ${l}`).join(', ')}">${segs.map(([k, l]) => c[k] ? `<span class="s-${k}" style="width:${(c[k] / total) * 100}%" title="${c[k]} ${l}"></span>` : '').join('')}</div>`;
}
const legend = (items) => `<div class="legend">${items.map(([c, l]) => `<span><i class="${c}"></i>${l}</span>`).join('')}</div>`;

function chainView(keys, focus, opts = {}) {
  if (keys.length < 2) return empty('No connected work', 'Nothing depends on this item and it depends on nothing.', '', 'link');
  const set = new Set(keys); const lv = {};
  const depth = (k, seen = new Set()) => { if (lv[k] != null) return lv[k]; if (seen.has(k)) return 0; seen.add(k); const ins = directIn(k).filter((x) => set.has(x)); return (lv[k] = ins.length ? Math.max(...ins.map((x) => depth(x, seen))) + 1 : 0); };
  keys.forEach((k) => depth(k));
  const cols = []; keys.forEach((k) => (cols[lv[k]] ||= []).push(k));
  const W = 200, NH = 116, GX = 42, GY = 18, PAD = 10;
  const maxRows = Math.max(...cols.map((c) => c.length)); const height = maxRows * (NH + GY) - GY + PAD * 2;
  const pos = {};
  cols.forEach((c, i) => { const off = (maxRows - c.length) * (NH + GY) / 2; c.forEach((k, j) => { pos[k] = { x: PAD + i * (W + GX), y: PAD + off + j * (NH + GY) }; }); });
  const width = PAD * 2 + cols.length * (W + GX) - GX;
  const rootSet = new Set(opts.roots || roots(focus || keys[keys.length - 1]));
  const edges = S.dependencies.filter((d) => set.has(d.from) && set.has(d.to)).map((d) => {
    const a = pos[d.from], b = pos[d.to]; const x1 = a.x + W, y1 = a.y + NH / 2, x2 = b.x, y2 = b.y + NH / 2; const mx = (x1 + x2) / 2;
    return `<path class="${problem(d.from) ? 'e-bad' : ''}" d="M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2 - 5} ${y2}" marker-end="url(#ah)"/>`;
  }).join('');
  const box = (k) => {
    const n = node(k); const p = pos[k]; let status, label, meta;
    if (n.type === 't') { status = n.rec.status === 'done' ? 'done' : problem(k) || (delayedByDependency(n.rec) ? 'at_risk' : n.rec.status); label = problem(k) === 'overdue' ? 'Overdue' : status === 'at_risk' ? 'Held up' : TASK_LABEL[n.rec.status]; meta = `${dept(n.rec.dept).name} · ${first(n.rec.owner)}`; }
    else if (n.type === 'h') { status = hStatus(n.rec); label = HANDOFF_LABEL[status]; meta = `${dept(n.rec.from).name} → ${dept(n.rec.to).name}`; }
    else { status = mStatus(n.rec); label = M_LABEL[status]; meta = `Due ${fmtDate(n.rec.due)}`; }
    return `<a class="cn t-${n.type} ${TONE[status] || 'neutral'} ${k === focus ? 'focus' : ''} ${rootSet.has(k) ? 'root' : ''}" href="${nodeHref(k)}" style="left:${p.x}px;top:${p.y}px;width:${W}px;height:${NH}px">
      <span class="cn-type">${rootSet.has(k) ? 'Original blocker' : typeName(k)}</span><b>${esc(nodeName(k))}</b><small>${esc(meta)}</small><span class="cn-st"><i></i>${esc(label)}</span></a>`;
  };
  return `<div class="chain-wrap"><div class="chain" style="width:${width}px;height:${height}px">
    <svg width="${width}" height="${height}"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#9AA8BA"/></marker></defs>${edges}</svg>
    ${keys.map(box).join('')}</div></div>
    ${legend([['k-root', 'Original blocker'], ['k-bad', 'Blocked or overdue'], ['k-warn', 'Waiting or held up'], ['k-good', 'Done']])}`;
}

/* ---------- AI summary ---------- */
function rootSentence(k) {
  const n = node(k); const r = n.rec;
  if (n.type === 't' && r.blocker && !r.blocker.resolvedAt) return r.blocker.text;
  if (n.type === 'h' && hStatus(r) === 'submitted') return `${r.deliverable} has waited ${dur(waitingMs(r))} for ${first(r.receiver)} to review it.`;
  if (n.type === 'h' && hStatus(r) === 'changes') return `${first(r.changes.by)} sent ${r.deliverable} back for changes.`;
  if (n.type === 't' && overdue(r)) return `${r.title} is overdue with ${first(r.owner)}.`;
  return `${nodeName(k)} is not cleared yet.`;
}
const sentenceCase = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function rulesSummary(list) {
  const risks = list.filter((i) => i.kind === 'risk'); const bp = blockedPeople();
  if (!list.length) return 'Nothing is blocked, late or waiting too long today.';
  const parts = [];
  if (risks[0]) { const r = risks[0]; const k = r.records[0]; parts.push(`${r.title.replace(' may slip', '')} may slip.`, rootSentence(k)); }
  if (risks.length > 1) parts.push(`${words(risks.length - 1)} more ${risks.length - 1 === 1 ? 'launch is' : 'launches are'} at risk.`);
  if (bp.length) parts.push(`${words(bp.length)} ${bp.length === 1 ? 'person is' : 'people are'} waiting on someone else.`);
  if (risks[0]) { const n = node(risks[0].records[0]); parts.push(`First move: ${sentenceCase(nodeName(risks[0].records[0]))} with ${first(n.type === 'h' ? actor(n.rec) : n.rec.owner)}.`); }
  return parts.join(' ');
}
function briefFacts(list) {
  const names = new Set(); const numbers = new Set();
  const facts = list.map((i) => { i.records.forEach((k) => names.add(nodeName(k))); i.affected.forEach((k) => names.add(nodeName(k)));
    const o = { id: i.id, kind: i.kind, title: i.title, what: i.what, records: i.records.map(nodeName), affected: i.affected.map(nodeName), why: i.why, next: i.next, owner: user(i.owner).name };
    JSON.stringify(o).match(/\d+/g)?.forEach((n) => numbers.add(n)); return o; });
  S.users.forEach((u) => names.add(u.name)); S.departments.forEach((d) => names.add(d.name)); S.milestones.forEach((m) => names.add(m.name)); S.projects.forEach((p) => names.add(p.name));
  return { manager: me().name, company: S.company.name, insights: facts, names: [...names], numbers: [...numbers] };
}
function summaryBlock(list, dark = false) {
  const b = UI.brief;
  if (b.state === 'loading') return `<div class="skel ${dark ? 'dark' : ''}"><i></i><i></i><i></i></div>`;
  const text = b.state === 'ok' ? b.out.summary : rulesSummary(list);
  return `<p class="summary">${esc(text)}</p>${b.state === 'error' ? `<p class="ai-err">The AI assistant could not write the summary: ${esc(b.err)}. Showing the rules-based summary.</p>` : ''}`;
}
const summaryBy = () => UI.brief.state === 'ok' ? 'Written by the AI assistant' : '';

/* ---------- dashboard ---------- */
const canDoneF = (f) => f.type === 't' ? can('close', f.rec) : f.status === 'submitted' && can('review', f.rec);
const textActs = (f) => `<span class="acts-t">
  <button class="tb" data-act="assign" data-key="${f.key}">Assign</button>
  <button class="tb" data-act="done" data-key="${f.key}" ${canDoneF(f) ? '' : 'disabled'} title="${canDoneF(f) ? 'Mark complete' : f.type === 'h' ? 'Only the receiving team can accept a submitted handoff' : 'Your role cannot complete this task'}">Complete</button>
  <button class="tb" data-act="snooze" data-key="${f.key}">Defer</button></span>`;
const dueText = (ts) => ts < now() ? `Overdue since ${fmtRel(ts)}` : `Due ${fmtRel(ts)}`;
const chips = (group, opts, val, counts = {}) => `<div class="chips seg" role="tablist">${opts.map(([v, l]) => `<button class="chip ${val === v ? 'on' : ''}" role="tab" aria-selected="${val === v}" data-act="chip" data-g="${group}" data-v="${v}"><span>${l}</span>${counts[v] != null ? `<em>${counts[v]}</em>` : ''}</button>`).join('')}</div>`;
function statusSelect(f) {
  if (f.type === 'h') return `<span class="st-static">${HANDOFF_LABEL[f.status]}</span>`;
  const t = f.rec; const opts = [['todo', 'Not started'], ['in_progress', 'In progress'], ['in_review', 'In review'], ['blocked', 'Blocked'], ['done', 'Completed']];
  return `<label class="st-sel ${TONE[t.status]}"><i></i><select data-act-change="cardstatus" data-key="${f.key}" aria-label="Status">${opts.map(([v, l]) => `<option value="${v}" ${t.status === v ? 'selected' : ''}>${l}</option>`).join('')}</select>${ic('down')}</label>`;
}
function taskCard(f, i) {
  const u = user(f.owner); const proj = project(f.type === 'h' ? milestone(f.rec.milestone).project : f.rec.project);
  return `<article class="tc ${i === 0 ? 'hl' : ''} lv-${f.level}" style="--i:${i}">
    <a class="tc-top" href="${nodeHref(f.key)}">${av(f.owner, 56, 'ring')}<b>${esc(u.name)}</b><small>${esc(u.title)}</small></a>
    <div class="tc-body"><span class="tc-kind">${f.type === 'h' ? `Handoff · ${esc(dept(f.rec.from).name)} to ${esc(dept(f.rec.to).name)}` : esc(dept(f.dept).name)}</span><a class="tc-title" href="${nodeHref(f.key)}">${esc(f.title)}</a>
      <p class="tc-due ${f.due < now() ? 'late' : ''}">${dueText(f.due)}</p><p class="tc-proj">${esc(proj.name)}</p></div>
    <div class="tc-why">${f.reasons.filter((x) => !/^(Overdue|Due )/.test(x)).slice(0, 2).map((x) => `<span>${esc(x)}</span>`).join('')}</div>
    <div class="tc-foot">${statusSelect(f)}<div class="tc-row"><button class="tb" data-act="assign" data-key="${f.key}">Assign</button><button class="tb dark" data-act="done" data-key="${f.key}" ${canDoneF(f) ? '' : 'disabled'} title="${canDoneF(f) ? '' : 'Only the receiving team can accept this handoff'}">Complete</button><button class="tb" data-act="snooze" data-key="${f.key}">Defer</button></div></div>
  </article>`;
}
function personCard(b, i) {
  const u = user(b.uid);
  return `<a class="pcard" href="${nodeHref(b.key)}" style="--i:${i}">
    ${av(b.uid, 64, b.blocked ? 'ring-bad' : 'ring-warn')}
    <b>${esc(u.name)}</b><small>${esc(u.title)}</small>
    <div class="pc-meta"><span class="lbl">Waiting on</span><span class="pc-on">${b.on.length ? b.on.map((x) => `${av(x, 20)}${esc(first(x))}${user(x).client ? ' at Cascade' : ''}`).join(' ') : 'Not recorded'}</span></div>
    <div class="pc-meta"><span class="lbl">Work item</span><span class="pc-task">${esc(b.task.title)}</span></div>
    <div class="pc-st ${b.blocked ? 'bad' : 'warn'}"><i></i>${b.blocked ? 'Blocked' : 'Waiting'} for ${dur(now() - b.since)}</div></a>`;
}
function pageDashboard() {
  const u = me(); const list = insights(); const all = feed(); const bp = blockedPeople();
  const tf = UI.chip.work || 'all';
  const work = tf === 'all' ? all : tf === 'urgent' ? all.filter((f) => f.level === 'high') : tf === 'overdue' ? all.filter((f) => f.due < now()) : all.filter((f) => f.due >= now() && f.due < now() + 7 * D);
  const bf = UI.chip.blk || 'all';
  const people = bf === 'all' ? bp : bf === 'blocked' ? bp.filter((b) => b.blocked) : bf === 'client' ? bp.filter((b) => b.on.some((x) => user(x).client)) : bp.filter((b) => b.on.length && !b.on.some((x) => user(x).client));
  const att = list.filter((i) => i.sev >= 2).slice(0, 3);
  const t0 = todayStart(); const today = S.activity.filter((e) => e.at >= t0 && (!e.target || sees(node(e.target)?.rec || {}))).sort((a, b) => b.at - a.at);
  const overnight = today.filter((e) => new Date(e.at).getHours() < 8); const daytime = today.filter((e) => new Date(e.at).getHours() >= 8);
  const mt = [...S.myTasks].sort((a, b) => a.done - b.done || a.due - b.due); const mtDone = mt.filter((t) => t.done).length;
  const next = S.schedule.find((x) => x.end > now()) || S.schedule[S.schedule.length - 1];
  const guest = next.with.find((x) => user(x).client) || next.with[0];
  const launches = S.milestones.filter((m) => !m.deliveredAt && sees(project(m.project))).sort((a, b) => a.due - b.due).slice(0, 5);
  const risks = list.filter((i) => i.kind === 'risk').length;
  const stat = (n, label, sub, href) => `<a class="hs" href="${href}"><b data-count="${n}">${n}</b><span>${label}</span><small>${sub}</small></a>`;
  const ev = (e) => `<li><span class="tl-time">${fmtTime(e.at)}</span><div class="tl-body">${av(e.actor, 30)}<div><p><b>${esc(user(e.actor).name)}</b> ${esc(e.text)}</p><small>${tool(e.source)}${e.target ? ` · ${link(e.target)}` : ''}</small></div></div></li>`;
  return `
  <section class="head hero2">
    <div class="h2-t"><p class="hd-date">${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <h1>${greeting()}, <b>${esc(first(u.id))}</b></h1>
      <p class="h2-s">${launches.length} launches this fortnight · ${blockedPeople().length} people waiting on someone · ${S.activity.filter((e) => e.at >= todayStart()).length} updates since midnight${LOG().length && !LOG()[LOG().length - 1].out ? ` · signed in at ${fmtTime(LOG()[LOG().length - 1].in)}` : ''}</p>
      <div class="h2-a"><button class="btn pill" data-act="m-create" data-project="organic">New task</button><a class="btn ghost light" href="#/feed">Open priority feed</a></div></div>
    <div class="h2-ph"><img src="img/team/highfive.jpg" alt="The Nexora marketing team"><span class="h2-cap">${S.users.filter((u) => !u.client).length} people · ${S.departments.length} teams · Bengaluru</span></div>
  </section>
  ${controlRoom()}
  ${dayRiver()}

  <div class="dash">
    <div class="d-main">
      <section class="dsec">
        <div class="sec-h"><h2>Blocked team members ${hot('blocked')}<a class="count" href="#/team?show=blocked">${bp.length} people</a></h2>${chips('blk', [['all', 'Everyone'], ['blocked', 'Blocked'], ['client', 'Waiting on client'], ['team', 'Waiting on a colleague']], bf, { all: bp.length, blocked: bp.filter((b) => b.blocked).length, client: bp.filter((b) => b.on.some((x) => user(x).client)).length, team: bp.filter((b) => b.on.length && !b.on.some((x) => user(x).client)).length })}</div>
        ${people.length ? `<div class="pcards">${people.map(personCard).join('')}</div>` : `<div class="card">${empty('Nobody in this group', 'Every open task here can move today.')}</div>`}
      </section>
      <section class="dsec">
        <div class="sec-h"><h2>Today’s priorities ${hot('priorities')}<a class="count" href="#/feed">${all.length} items</a></h2>${chips('work', [['all', 'All work'], ['urgent', 'Urgent'], ['overdue', 'Overdue'], ['week', 'Due this week']], tf, { all: all.length, urgent: all.filter((f) => f.level === 'high').length, overdue: all.filter((f) => f.due < now()).length, week: all.filter((f) => f.due >= now() && f.due < now() + 7 * D).length })}</div>
        ${work.length ? `<div class="tcards">${work.slice(0, 5).map(taskCard).join('')}<a class="tc more" href="#/feed"><b>${Math.max(0, work.length - 5)} more</b><span>Open the priority feed</span></a></div>` : `<div class="card">${empty('Nothing in this view', 'Try another filter or open the priority feed.')}</div>`}
      </section>
      <div class="d-grid">
        ${card(`Activity today ${hot('activity')}`, today.length ? `<div class="act2"><div><p class="grp">Overnight from Seattle</p><ol class="tline">${overnight.map(ev).join('') || '<li class="muted">No overnight updates</li>'}</ol></div><div><p class="grp">Today in Bengaluru</p><ol class="tline">${daytime.slice(0, 6).map(ev).join('')}</ol></div></div>` : empty('No updates yet today', 'Updates from Slack, Jira, GitHub and Gmail appear here.'), `<small class="muted">${today.length} updates from ${new Set(today.map((e) => e.source)).size} tools</small>`, 'span12" id="dash-today')}
      </div>
    </div>

    <aside class="d-side">
      <section class="dark meet">
        <div class="meet-ph"><img src="${user(guest).avatar}" alt="${esc(user(guest).name)}"><span class="meet-tag">${next.at <= now() && next.end > now() ? 'Live now' : `Next · ${fmtTime(next.at)}`}</span></div>
        <div class="meet-b"><b>${esc(next.title)}</b><small>${esc(user(guest).name)} · ${esc(next.where)}</small>
          <div class="meet-row">${avs(next.with, 26)}<a class="tb light" ${next.item ? `href="${nodeHref(next.item)}"` : 'href="#dash-day"'}>Open</a></div></div>
      </section>
      <section class="dark brief2">
        <div class="b2-h"><h2>Daily briefing ${hot('briefing')}</h2><small>${summaryBy()}</small></div>
        ${summaryBlock(list)}
        ${aiAvailable() ? `<button class="lnk light" data-act="brief-ai" ${UI.brief.state === 'loading' ? 'disabled' : ''}>${UI.brief.state === 'ok' ? 'Rewrite with AI assistant' : 'Write with AI assistant'}</button>` : ''}
        <ol class="b2-list">${att.map((i) => `<li><span class="b2-dot ${i.kind}"></span><div><a href="${nodeHref(i.records[0])}">${esc(i.title)}</a><p>${esc(i.next)}</p><button class="tb light" data-act="ins" data-id="${i.id}">${esc({ review: 'Review', escalate: 'Escalate', resolve: 'Resolve', request_update: 'Request update', open: 'Open' }[i.action.type])}</button></div></li>`).join('')}</ol>
        <form class="ask" data-form="ask"><input name="q" placeholder="Ask about your team" aria-label="Ask about your team"><button class="tb light">Ask</button></form>
      </section>
      <section class="card mine" id="dash-day">
        <div class="mine-h"><h2>Your day</h2><p>${mtDone} of ${mt.length} done</p></div>
        <ul class="mytasks2">${[...mt.filter((t) => !t.done), ...mt.filter((t) => t.done)].map((t) => `<li class="${t.done ? 'done' : ''} ${!t.done && t.due < now() ? 'late' : ''}"><time>${t.done ? 'Done' : fmtTime(t.due)}</time><div>${t.item ? `<a href="${nodeHref(t.item)}">${esc(t.title)}</a>` : `<span>${esc(t.title)}</span>`}${!t.done && t.due < now() ? '<small>Past its time</small>' : ''}</div><label class="mt-btn"><input type="checkbox" data-act-change="my" data-id="${t.id}" ${t.done ? 'checked' : ''}><span>${t.done ? 'Undo' : 'Mark done'}</span></label></li>`).join('')}</ul>
      </section>
    </aside>
  </div>`;
}

/* ---------- priority feed ---------- */
function pageFeed(r) {
  const show = r.q.show || 'active', fd = r.q.dept || 'all', fl = r.q.level || 'all', ft = r.q.type || 'all';
  let items = feed({ includeSnoozed: true }).filter((f) => show === 'snoozed' ? f.snoozed : !f.snoozed);
  if (fd !== 'all') items = items.filter((f) => f.dept === fd || f.rec.from === fd);
  if (fl !== 'all') items = items.filter((f) => f.level === fl);
  if (ft !== 'all') items = items.filter((f) => f.type === ft);
  const filtered = show !== 'active' || fd !== 'all' || fl !== 'all' || ft !== 'all';
  const cardFor = (f, i) => f.snoozed ? taskCard(f, i).replace(/<div class="tc-row">[\s\S]*?<\/div><\/div>/, `<div class="tc-row"><button class="tb dark" data-act="unsnooze" data-key="${f.key}">Restore</button></div></div>`).replace('<p class="tc-proj">', `<p class="tc-def">Deferred ${f.rec.snooze.mode === 'change' ? 'until there is a new update' : `until ${fmtWhen(f.rec.snooze.until)}`}</p><p class="tc-proj">`) : taskCard(f, i);
  return `${pageHead('Priority feed', 'Every open task and handoff ranked by urgency and impact')}
  <div class="toolbar">${sel('show', [['active', 'Open work'], ['snoozed', 'Deferred work']], show, 'Show')}${sel('level', [['all', 'Any priority'], ['high', 'Urgent'], ['medium', 'High'], ['low', 'Normal']], fl, 'Priority')}${sel('type', [['all', 'Tasks and handoffs'], ['t', 'Tasks'], ['h', 'Handoffs']], ft, 'Type')}${sel('dept', deptOpts('All teams'), fd, 'Team')}</div>
  <p class="resultline">${items.length} ${items.length === 1 ? 'item' : 'items'}${filtered ? ' · <button class="lnk" data-act="clearf">Clear filters</button>' : ''}</p>
  ${items.length ? `<div class="cardgrid">${items.map(cardFor).join('')}</div>`
    : show === 'snoozed' ? `<div class="card">${empty('Nothing is deferred', 'Deferred work returns on time or when there is a new update.', '<a class="btn ghost" href="#/feed">Back to open work</a>')}</div>`
    : `<div class="card">${empty('No items match these filters', 'Change the priority, type or team to see more.', '<button class="btn ghost" data-act="clearf">Clear filters</button>')}</div>`}
  <details class="card how"><summary>How priority is calculated</summary>
    <div class="how-grid">${[['Overdue or due today', '+3'], ['Due tomorrow', '+2'], ['Due this week', '+1'], ['Blocked', '+2'], ['Each item that depends on it (up to three)', '+1'], ['Its launch is at risk', '+2'], ['Waiting more than two days for review', '+1'], ['Changes requested', '+1'], ['High priority task', '+1'], ['Waiting on another team', '+1']].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>
    <p class="muted center">Urgent is 8 points or more. High is 5 to 7. Normal is under 5.</p></details>`;
}

/* ---------- handoffs ---------- */
function handoffCard(h, i) {
  const s = hStatus(h); const dn = downstream(`h:${h.id}`).filter((k) => k[0] !== 'm').length; const ms = milestone(h.milestone);
  return `<a class="hc ${TONE[s]}" href="#/handoff/${h.id}" style="--i:${i}">
    <div class="hc-people">${av(h.sender, 52, 'ring')}<span class="hc-arrow"></span>${av(h.receiver, 52, 'ring')}</div>
    <p class="hc-teams">${esc(dept(h.from).name)} to ${esc(dept(h.to).name)}</p>
    <b>${esc(h.deliverable)}</b>
    <p class="hc-names">${esc(first(h.sender))} hands over to ${esc(first(h.receiver))}</p>
    <div class="hc-facts"><span><small>Status</small>${hSt(h)}</span><span><small>${s === 'accepted' ? 'Accepted' : s === 'awaiting' ? 'Due' : 'Waiting'}</small>${s === 'accepted' ? fmtDate(h.acceptedAt) : s === 'awaiting' ? fmtDate(h.expected) : dur(waitingMs(h))}</span><span><small>Depends on it</small>${dn} ${dn === 1 ? 'item' : 'items'}</span></div>
    <p class="hc-ms">For ${esc(ms.name)}</p></a>`;
}
function handoffTable(hs) {
  if (!hs.length) return `<div class="card">${empty('No handoffs match', 'Try another status or team.')}</div>`;
  return `<div class="cardgrid">${hs.map(handoffCard).join('')}</div>`;
}
function pageHandoffs(r) {
  const all = S.handoffs.filter(sees); const fs = r.q.status || 'all', ff = r.q.from || 'all', ft = r.q.to || 'all';
  let hs = all; if (fs !== 'all') hs = hs.filter((h) => hStatus(h) === fs); if (ff !== 'all') hs = hs.filter((h) => h.from === ff); if (ft !== 'all') hs = hs.filter((h) => h.to === ft);
  const order = ['overdue', 'blocked', 'changes', 'submitted', 'awaiting', 'accepted'];
  hs = hs.sort((a, b) => order.indexOf(hStatus(a)) - order.indexOf(hStatus(b)));
  const open = all.filter((h) => hStatus(h) !== 'accepted').length;
  return `${pageHead('Handoffs', 'Work passing from one team to another and how long each handover has waited')}
  <div class="toolbar">${sel('status', [['all', `Any status (${all.length})`], ...order.map((x) => [x, `${HANDOFF_LABEL[x]} (${all.filter((h) => hStatus(h) === x).length})`])], fs, 'Status')}${sel('from', deptOpts('Any team'), ff, 'Handed over by')}${sel('to', deptOpts('Any team'), ft, 'Received by')}</div>
  <p class="resultline">${open} open of ${all.length} handoffs${(fs !== 'all' || ff !== 'all' || ft !== 'all') ? ' · <button class="lnk" data-act="clearf">Clear filters</button>' : ''}</p>
  ${handoffTable(hs)}`;
}

/* ---------- item detail ---------- */
function evidence(keys) {
  const evs = evidenceFor(keys);
  if (!evs.length) return '<p class="muted">No recorded activity yet.</p>';
  return `<ol class="tline">${evs.map((e) => `<li><span class="tl-time">${fmtWhen(e.at).replace(' · ', '<br>')}</span><span class="tl-dot"></span><div class="tl-body">${av(e.actor, 28)}<div><p><b>${esc(first(e.actor))}</b> ${esc(e.text)}</p><small>${tool(e.source)}</small></div></div></li>`).join('')}</ol>`;
}
function comments(key) {
  const cs = S.comments.filter((c) => c.target === key).sort((a, b) => a.at - b.at);
  return `<ul class="comments">${cs.map((c) => `<li>${av(c.author, 30)}<div><p><b>${esc(user(c.author).name)}</b><small>${fmtWhen(c.at)}</small></p><p>${esc(c.text)}</p></div></li>`).join('') || '<li class="muted">No comments yet.</li>'}</ul>
  ${can('comment') ? `<form class="cform" data-form="comment" data-key="${key}">${av(S.me, 30)}<textarea name="text" rows="1" placeholder="Write a comment" required></textarea><button class="btn sm">Post</button></form>` : ''}`;
}
function pageItem(type, id) {
  const r = type === 't' ? task(id) : handoff(id); if (!r || !sees(r)) return notFound();
  const key = `${type}:${id}`; const isH = type === 'h'; const f = feedItem(key); const s = isH ? hStatus(r) : r.status;
  const open = isH ? s !== 'accepted' : s !== 'done'; const owner = isH ? actor(r) : r.owner; const ou = user(owner);
  const b = isH ? (task(r.task)?.blocker?.resolvedAt ? null : task(r.task)?.blocker) : (r.blocker && !r.blocker.resolvedAt ? r.blocker : null);
  const ins = insights().find((i) => i.records.includes(key) || i.id === `i-${key}`);
  const projId = isH ? milestone(r.milestone).project : r.project;
  const more = [];
  if (open) {
    if (isH && ['awaiting', 'overdue', 'changes'].includes(s) && can('submit', r)) more.push(['m-submit', s === 'changes' ? 'Resubmit the handoff' : 'Submit the handoff']);
    if (isH && s === 'submitted' && can('review', r)) more.push(['m-changes', 'Request changes']);
    if (can('request_update')) more.push(['m-update', 'Request an update']);
    if (!isH && !b && can('escalate', r)) more.push(['m-block', 'Flag a blocker']);
    const bt = isH ? task(r.task) : r; if (bt?.blocker && !bt.blocker.resolvedAt) { if (!bt.blocker.escalated && can('escalate', bt)) more.push(['m-escalate', 'Escalate the blocker']); if (can('resolve', bt)) more.push(['m-resolve', 'Resolve the blocker']); }
    if (can('due', r)) more.push(['m-due', 'Change the due date']);
  }
  return `<div class="rec-head">
    <p class="rh-kind">${isH ? `Handoff from ${esc(dept(r.from).name)} to ${esc(dept(r.to).name)}` : `Task in ${esc(dept(r.dept).name)}`} · <a href="#/project/${projId}">${esc(project(projId).name)}</a></p>
    <h1>${esc(isH ? r.deliverable : r.title)}</h1>
    <div class="rh-people">${isH ? `<span class="rh-p">${av(r.sender, 56, 'ring')}<b>${esc(user(r.sender).name)}</b><small>Hands over</small></span><span class="hc-arrow"></span><span class="rh-p">${av(r.receiver, 56, 'ring')}<b>${esc(user(r.receiver).name)}</b><small>Reviews</small></span>` : `<span class="rh-p">${av(owner, 64, 'ring')}<b>${esc(ou.name)}</b><small>${esc(ou.title)}</small></span>`}</div>
    <div class="rh-facts"><span><small>Status</small>${isH ? hSt(r) : tSt(r)}</span><span><small>${isH ? 'Expected' : 'Due'}</small><b class="${f.due < now() && open ? 'late' : ''}">${fmtDate(f.due)}</b></span><span><small>Priority</small>${lvl(f.level)}</span>${r.milestone ? `<span><small>Launch</small><b>${esc(milestone(r.milestone).name)}</b></span>` : ''}</div>
    ${open ? `<div class="rh-acts acts"><button class="btn" data-act="assign" data-key="${key}">${isH ? 'Assign who acts' : 'Assign'}</button><button class="btn ghost" data-act="done" data-key="${key}" ${canDoneF(f) ? '' : 'disabled'} title="${canDoneF(f) ? '' : 'Only the receiving team can accept this handoff'}">${isH ? 'Accept handoff' : 'Mark complete'}</button>${f.snoozed ? `<button class="btn ghost" data-act="unsnooze" data-key="${key}">Restore</button>` : `<button class="btn ghost" data-act="snooze" data-key="${key}">Defer</button>`}${more.length ? `<label class="sel"><span class="sel-box"><select data-act-change="more" data-key="${key}" data-task="${isH ? r.task : r.id}" aria-label="More actions"><option value="">More actions</option>${more.map(([a, l]) => `<option value="${a}">${l}</option>`).join('')}</select>${ic('down')}</span></label>` : ''}</div>` : '<p class="muted dside">This work is closed.</p>'}
  </div>
  ${b ? `<div class="callout bad center"><b>Blocked since ${fmtWhen(b.raisedAt)}</b><p>${esc(b.text)}</p>${b.escalated ? `<small>Escalated to ${esc(user(b.escalated.to).name)} ${fmtWhen(b.escalated.at)}</small>` : ''}</div>` : ''}
  ${isH && r.changes && s === 'changes' ? `<div class="callout warn center"><b>Changes requested by ${esc(user(r.changes.by).name)}</b><p>${esc(r.changes.reason)}</p></div>` : ''}
  ${card('How this work flows', journeyView(key), '', 'jr-card')}
  <div class="grid2">
    ${ins ? card('Why it matters', `<p class="why-t">${esc(ins.what)}</p><p class="muted">${esc(ins.why)}</p><p class="why-next">${esc(ins.next)}</p><small class="muted">${ins.kind === 'risk' ? 'Forecast by the rules engine' : 'Taken from the records'}</small>`, '', 'center-card') : card('Why it matters', `<p class="why-t">${f.reasons.length ? f.reasons.join('. ') + '.' : 'No urgency signals right now.'}</p>`, '', 'center-card')}
    ${card('Why it ranks here', `<div class="bigscore"><b>${f.score}</b><span>points</span></div><ul class="why">${f.reasons.map((x) => `<li>${esc(x)}</li>`).join('') || '<li>No urgency signals</li>'}</ul>`, '', 'center-card')}
  </div>
  ${isH ? card('Acceptance criteria', `<ul class="crit">${r.criteria.map((c) => `<li>${s === 'accepted' ? ic('check') : '<i></i>'}${esc(c)}</li>`).join('')}</ul>`, '', 'center-card') : ''}
  <div class="grid2">
    ${card('Activity', evidence(isH ? [key, `t:${r.task}`] : [key, ...S.handoffs.filter((h) => h.task === id).map((h) => `h:${h.id}`)]))}
    ${card('Comments', comments(key))}
  </div>`;
}

function pageProject(id) {
  const p = project(id); if (!p || !sees(p)) return notFound();
  const ts = S.tasks.filter((t) => t.project === id); const ms = S.milestones.filter((m) => m.project === id).sort((a, b) => a.due - b.due);
  const hs = S.handoffs.filter((h) => milestone(h.milestone)?.project === id); const dn = ts.filter((t) => t.status === 'done').length;
  const items = feed().filter((f) => (f.type === 't' ? f.rec.project : milestone(f.rec.milestone).project) === id);
  return `${pageHead(p.name, `${esc(p.summary)} Led by ${esc(user(p.owner).name)}.`)}
  <section class="card center-card"><div class="card-h"><h2>Launches</h2><small class="muted">${dn} of ${ts.length} tasks completed</small></div>
    <ol class="jr-track">${ms.map((m, i) => { const st2 = stepState(`m:${m.id}`); return `<li class="js ${st2}" style="--i:${i}"><a href="#/project/${id}"><span class="js-dot">${st2 === 'done' ? ic('check') : i + 1}</span><b>${esc(m.name)}</b><small>${fmtDate(m.due)}</small><em>${M_LABEL[mStatus(m)]}</em></a></li>`; }).join('')}</ol>
    ${ms.filter((m) => mStatus(m) === 'at_risk').map((m) => `<p class="risk-line"><b>${esc(m.name)}</b> is at risk because ${mReasons(m).map((k) => link(k)).join(' and ')} ${mReasons(m).length === 1 ? 'is' : 'are'} not cleared.</p>`).join('')}
  </section>
  <h2 class="sec">Open work</h2>
  ${items.length ? `<div class="cardgrid">${items.map(taskCard).join('')}</div>` : `<div class="card">${empty('No open work', 'Everything in this project is complete.')}</div>`}
  <h2 class="sec">Handoffs</h2>
  ${handoffTable(hs)}`;
}

/* ---------- team ---------- */
function pageTeam(r) {
  const fd = r.q.dept || 'all', show = r.q.show || 'all'; const bp = blockedPeople(); const bmap = new Map(bp.map((b) => [b.uid, b]));
  let people = S.users.filter((u) => u.dept && visibleDepts().includes(u.dept));
  if (fd !== 'all') people = people.filter((u) => u.dept === fd);
  if (show === 'blocked') people = people.filter((u) => bmap.has(u.id));
  const wl = Object.fromEntries(workload().map((w) => [w.uid, w]));
  const deps = S.departments.filter((d) => visibleDepts().includes(d.id));
  return `${pageHead('Team', `${S.users.length} people across ${S.departments.length} departments. See who is blocked and what they are waiting on.`)}
  <div class="toolbar">${sel('show', [['all', 'Everyone'], ['blocked', 'Blocked or held up']], show, 'Show')}${sel('dept', deptOpts(), fd, 'Department')}</div>
  ${people.length ? `<div class="pgrid">${people.map((u) => { const b = bmap.get(u.id); const w = wl[u.id] || { open: 0 }; return `<a class="card person ${b ? (b.blocked ? 'bad' : 'warn') : ''}" href="${b ? nodeHref(b.key) : `#/search?q=${encodeURIComponent(u.name)}&type=task`}">
    ${av(u.id, 64, b ? (b.blocked ? 'ring-bad' : 'ring-warn') : 'ring')}<b>${esc(u.name)}</b><small>${esc(u.title)}</small>
    <span class="p-dept">${esc(dept(u.dept).name)}</span>
    <span class="p-state">${b ? st(b.blocked ? 'blocked' : 'at_risk', b.blocked ? 'Blocked' : 'Held up') : st('on_track', 'Not blocked')}</span>
    ${b ? `<span class="p-why">${esc(b.task.title)}${b.on.length ? `<span>waiting on ${b.on.map(first).join(', ')}</span>` : ''}</span>` : `<span class="p-why muted">${w.open} open ${w.open === 1 ? 'task' : 'tasks'}</span>`}</a>`; }).join('')}</div>` : empty('Nobody matches', show === 'blocked' ? 'Nobody in this view is blocked.' : 'No people in this department.', '<button class="btn ghost" data-act="clearf">Clear filters</button>', 'team')}
  <div class="grid2">
    ${card('Department health', `<div class="dh">${deps.map((d) => { const c = deptHealth(d.id); return `<a class="dh-row" href="#/team?dept=${d.id}">${av(d.head, 28)}<span class="dh-name">${esc(d.name)}</span>${stackBar(c)}<span class="dh-n">${c.done}/${c.total}</span></a>`; }).join('')}</div>${legend([['s-done', 'Done'], ['s-on_track', 'On track'], ['s-at_risk', 'At risk'], ['s-blocked', 'Blocked']])}`)}
    ${me().role === 'admin' ? card('Reporting line', `<ul class="tree">${dmTree('elena')}</ul>`) : ''}
  </div>`;
}
const dmTree = (id) => { const kids = S.users.filter((u) => u.manager === id && !u.client); return `<li><span class="tnode">${av(id, 30)}<span><b>${esc(user(id).name)}</b><small>${esc(user(id).title)}</small></span></span>${kids.length ? `<ul>${kids.map((k) => dmTree(k.id)).join('')}</ul>` : ''}</li>`; };

/* ---------- AI brief ---------- */
function insightCard(i) {
  const open = UI.ev.has(i.id); const ev = evidenceFor(i.records);
  const actLabel = { review: 'Review the handoff', escalate: 'Escalate the blocker', resolve: 'Resolve the blocker', request_update: 'Request an update', open: 'Open the project' }[i.action.type];
  return `<article class="card ins ${i.kind}">
    <div class="ins-h"><span class="tag ${i.kind === 'risk' ? 'warn' : 'info'}">${i.kind === 'risk' ? 'Inferred risk' : 'Confirmed fact'}</span><h3>${esc(i.title)}</h3></div>
    <div class="six">
      <div><dt>What happened</dt><dd>${esc(i.what)}${i.basis ? `<ul class="basis">${i.basis.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}</dd></div>
      <div><dt>Evidence</dt><dd>${ev.length} recorded ${ev.length === 1 ? 'event' : 'events'} on ${i.records.map((k) => link(k)).join(', ')}</dd></div>
      <div><dt>Affected</dt><dd>${i.affected.length ? i.affected.slice(0, 4).map((k) => link(k)).join(', ') + (i.affected.length > 4 ? ` and ${i.affected.length - 4} more` : '') : 'No downstream work'}</dd></div>
      <div><dt>Why it matters</dt><dd>${esc(i.why)}</dd></div>
      <div><dt>Next step</dt><dd>${esc(i.next)}</dd></div>
      <div><dt>Responsible</dt><dd>${who(i.owner, true, 28)}</dd></div>
    </div>
    ${open ? `<div class="evbox">${evidence(i.records)}</div>` : ''}
    <div class="ins-f"><button class="btn ghost sm" data-act="ev" data-id="${i.id}">${open ? 'Hide evidence' : 'Inspect evidence'}</button><button class="btn sm" data-act="ins" data-id="${i.id}">${esc(actLabel)}</button></div>
  </article>`;
}
function pageBrief(r) {
  const list = insights(); const kind = r.q.kind || 'all';
  let order = list; const b = UI.brief; if (b.state === 'ok' && b.out.order.length) order = [...b.out.order.map((x) => list.find((i) => i.id === x)).filter(Boolean), ...list.filter((i) => !b.out.order.includes(i.id))];
  const shown = order.filter((i) => kind === 'all' || i.kind === kind);
  const blocked = S.tasks.filter((t) => t.blocker && !t.blocker.resolvedAt && sees(t));
  return `${pageHead('AI brief', `${list.length} insights from ${S.activity.length} recorded updates. Confirmed facts come straight from the records. Inferred risks are forecasts and are labelled as such.`)}
  <section class="card summary-card"><div class="card-h"><h2>Summary</h2><span class="hero-by">${aiAvailable() ? `<button class="btn ghost sm" data-act="brief-ai" ${b.state === 'loading' ? 'disabled' : ''}>${b.state === 'ok' ? 'Rewrite with AI assistant' : 'Write with AI assistant'}</button>` : '<span class="st neutral"><i></i>No AI model connected · rules engine</span>'}<small class="muted">${summaryBy()}</small></span></div>${summaryBlock(list)}</section>
  <div class="toolbar">${sel('kind', [['all', `All insights (${list.length})`], ['risk', `Inferred risks (${list.filter((i) => i.kind === 'risk').length})`], ['fact', `Confirmed facts (${list.filter((i) => i.kind === 'fact').length})`]], kind, 'Show')}</div>
  ${shown.length ? shown.map(insightCard).join('') : empty('Nothing to report', 'No handoff, task or blocker needs attention.')}
  ${card('How each open blocker is classified', `<table class="tbl"><thead><tr><th>Task</th><th>Written update</th><th>Category</th><th>By</th></tr></thead><tbody>${blocked.map((t) => { const a = UI.cls.out[t.id]; return `<tr class="click" data-go="#/task/${t.id}"><td><b>${esc(t.title)}</b></td><td>${esc(t.blocker.text)}</td><td>${esc(a ? a.category : t.blocker.category || classify(t.blocker.text))}</td><td class="muted">${a ? `AI assistant · ${esc(a.reason)}` : 'Rules'}</td></tr>`; }).join('') || '<tr><td colspan="4" class="muted">No open blockers.</td></tr>'}</tbody></table>${UI.cls.state === 'error' ? `<p class="ai-err">${esc(UI.cls.err)}. Showing the rule-based categories.</p>` : ''}`,
    aiAvailable() ? `<button class="btn ghost sm" data-act="cls-ai" ${UI.cls.state === 'loading' ? 'disabled' : ''}>${UI.cls.state === 'loading' ? 'Reading…' : 'Classify with the AI assistant'}</button>` : '')}`;
}

/* ---------- reports ---------- */
function insightTables() {
  const m = metrics(); const d0 = todayStart(); const teams = S.departments.filter((d) => visibleDepts().includes(d.id));
  const ms = S.milestones.filter((x) => sees(project(x.project))).sort((a, b) => a.due - b.due);
  const late = S.milestones.filter((x) => x.deliveredAt && x.deliveredAt > x.due);
  const openH = S.handoffs.filter((h) => sees(h) && ['submitted', 'changes', 'overdue', 'blocked'].includes(hStatus(h))).sort((a, b) => waitingMs(b) - waitingMs(a));
  const probs = [...S.tasks.map((t) => `t:${t.id}`), ...S.handoffs.map((h) => `h:${h.id}`)].filter((k) => problem(k)).map((k) => ({ k, n: downstream(k).filter((x) => x[0] !== 'm').length })).sort((a, b) => b.n - a.n);
  const top = probs[0]; const topNode = top && node(top.k); const topOwner = topNode ? (topNode.type === 'h' ? actor(topNode.rec) : (topNode.rec.blocker?.on || topNode.rec.owner)) : null;
  const evTeam = (e) => { const n = e.target && node(e.target); if (!n) return null; return n.type === 't' ? n.rec.dept : n.type === 'h' ? n.rec.from : null; };
  const week = teams.map((d) => ({ d, n: S.activity.filter((e) => e.at >= d0 - 6 * D && evTeam(e) === d.id).length })).sort((a, b) => b.n - a.n);
  const loads = S.users.filter((u) => u.dept && visibleDepts().includes(u.dept)).map((u) => { const ts = S.tasks.filter((t) => t.owner === u.id && t.status !== 'done'); return { u, n: ts.length, stuck: ts.filter((t) => ['blocked', 'at_risk'].includes(tCategory(t))).length }; }).sort((a, b) => b.n - a.n || b.stuck - a.stuck);
  const hm = [...m.hoursTasks].sort((a, b) => b.blockedHours - a.blockedHours);
  const bars = (items) => { const mx = Math.max(1, ...items.map((x) => x[1])); return `<div class="gl-bars">${items.map(([l, v, t, c]) => `<span><small>${esc(l)}</small><i class="${c || ''}" style="--w:${Math.max(6, (v / mx) * 100)}%"></i><em>${esc(t)}</em></span>`).join('')}</div>`; };
  const ownerCell = (uid, note = '') => uid ? `<span class="qt-own">${av(uid, 34)}<span><b>${esc(user(uid).name)}</b><small>${esc(note || user(uid).title)}</small></span></span>` : '';
  const rows = [
    ['Are launches landing on time?', `${m.onTime} of ${m.delivered} delivered milestones landed on time.${late.length ? ` ${late.map((x) => x.name).join(' and ')} landed late.` : ''} ${ms.filter((x) => mStatus(x) === 'at_risk').length} upcoming ${ms.filter((x) => mStatus(x) === 'at_risk').length === 1 ? 'milestone is' : 'milestones are'} at risk.`,
      `<div class="gl-dots">${ms.map((x) => `<span title="${esc(x.name)}"><i class="${mStatus(x)}"></i></span>`).join('')}</div><small class="gl-k">navy on time · burgundy late · amber at risk</small>`, ownerCell('elena', 'Digital Marketing Manager')],
    ['Which handover has waited longest?', openH[0] ? `${openH[0].deliverable} has waited ${dur(waitingMs(openH[0]))} with ${first(actor(openH[0]))}. ${openH.length - 1} other ${openH.length - 1 === 1 ? 'handover is' : 'handovers are'} still open.` : 'No handover is waiting.',
      bars(openH.slice(0, 3).map((h) => [h.deliverable, waitingMs(h), dur(waitingMs(h)), TONE[hStatus(h)]])), openH[0] ? ownerCell(actor(openH[0])) : ''],
    ['What is holding up the most work?', top ? `${nodeName(top.k)} holds up ${words(top.n).toLowerCase()} ${top.n === 1 ? 'item' : 'items'} downstream.` : 'Nothing is holding up other work.',
      top ? `<div class="gl-chain">${journey(top.k).slice(journey(top.k).indexOf(top.k)).map((k, i) => `<i class="${i === 0 ? 'stuck' : k[0] === 'm' ? 'goal' : ''}" title="${esc(nodeName(k))}"></i>`).join('<b></b>')}</div><small class="gl-k">blocker first · launch last</small>` : '', top ? ownerCell(topOwner) : ''],
    ['What have blockers cost us?', `${m.hoursLost} hours recorded across ${words(m.hoursTasks.length).toLowerCase()} tasks.${hm[0] ? ` ${hm[0].title} cost the most at ${hm[0].blockedHours} hours.` : ''}`,
      bars(hm.slice(0, 3).map((t) => [t.title, t.blockedHours, `${t.blockedHours}h`, t.status === 'done' ? 'good' : 'bad'])), hm[0] ? ownerCell(hm[0].owner) : ''],
    ['Which team is busiest this week?', `${week[0].d.name} posted ${week[0].n} updates in seven days.${week.filter((x) => !x.n).length ? ` ${words(week.filter((x) => !x.n).length)} ${week.filter((x) => !x.n).length === 1 ? 'team' : 'teams'} posted no updates.` : ''}`,
      `<div class="gl-cols">${week.map((x) => `<span title="${esc(x.d.name)} · ${x.n}"><i style="--h:${Math.max(8, (x.n / Math.max(1, week[0].n)) * 100)}%"></i><small>${esc(x.d.name.split(' ')[0])}</small></span>`).join('')}</div>`, ownerCell(week[0].d.head)],
    ['Who is carrying the most open work?', `${loads[0].u.name} holds ${loads[0].n} open ${loads[0].n === 1 ? 'task' : 'tasks'}${loads[0].stuck ? ` and ${loads[0].stuck} ${loads[0].stuck === 1 ? 'is' : 'are'} stuck` : ''}. Most people hold one.`,
      `<div class="gl-people">${loads.slice(0, 5).map((x) => `<span>${av(x.u.id, 30, x.stuck ? 'ring-bad' : '')}<b>${x.n}</b></span>`).join('')}</div>`, ownerCell(loads[0].u.id)]
  ];
  const risk = insights().filter((i) => i.sev >= 2).slice(0, 5);
  return `<section class="qt-wrap"><h2 class="qt-h">How is delivery going this week?</h2>
    <table class="qt"><thead><tr><th>Question</th><th>What the records say</th><th>At a glance</th><th>Owner</th></tr></thead><tbody>
    ${rows.map(([q, a, g, o], i) => `<tr style="--i:${i}"><th>${q}</th><td>${esc(a)}</td><td class="qt-g">${g}</td><td>${o}</td></tr>`).join('')}</tbody></table></section>
  <section class="qt-wrap"><h2 class="qt-h">What could slip next and how do we prevent it?</h2>
    <table class="qt risk"><thead><tr><th>What could slip</th><th>Root cause</th><th>Who feels it</th><th>What we change</th><th>Owner</th></tr></thead><tbody>
    ${risk.map((i, n) => { const aff = i.affected.filter((k) => k[0] !== 'm').slice(0, 3); const people = [...new Set(aff.map((k) => { const x = node(k); return x.type === 'h' ? actor(x.rec) : x.rec.owner; }))];
      return `<tr style="--i:${n}"><th><a class="qt-pill" href="${nodeHref(i.records[0])}">${esc(i.title)}</a></th><td>${esc(i.what)}</td><td>${people.length ? `<span class="qt-who">${avs(people, 26)}<small>${people.map(first).join(', ')}</small></span>` : `<small>${esc(i.why)}</small>`}</td><td class="qt-change">${esc(i.next)}</td><td>${ownerCell(i.owner)}</td></tr>`; }).join('')}</tbody></table></section>`;
}

function pageReports(r) {
  const m = metrics(); const d0 = todayStart();
  const days = [...Array(10)].map((_, i) => d0 - (9 - i) * D);
  const dayLabel = (t) => new Date(t).toLocaleDateString('en-GB', { weekday: 'short' });
  const evTeam = (e) => { const n = e.target && node(e.target); if (!n) return null; return n.type === 't' ? n.rec.dept : n.type === 'h' ? n.rec.from : null; };
  const perDay = days.map((t) => S.activity.filter((e) => e.at >= t && e.at < t + D).length); const maxDay = Math.max(1, ...perDay);
  const teams = S.departments.filter((d) => visibleDepts().includes(d.id)); const last7 = days.slice(-7);
  const heat = teams.map((d) => last7.map((t) => S.activity.filter((e) => e.at >= t && e.at < t + D && evTeam(e) === d.id).length)); const maxHeat = Math.max(1, ...heat.flat());
  const all = S.tasks.filter(sees);
  const sparkLine = (vals, col) => { if (vals.length < 2) vals = [0, ...vals, ...(vals.length ? [] : [0])]; const mx = Math.max(1, ...vals); const W = 120, Hh = 44; const p = vals.map((v, i) => `${(i / (vals.length - 1)) * W},${Hh - 4 - (v / mx) * (Hh - 10)}`); return `<svg class="sl" viewBox="0 0 ${W} ${Hh}"><polyline points="${p.join(' ')}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${p[p.length - 1].split(',')[0]}" cy="${p[p.length - 1].split(',')[1]}" r="4" fill="${col}"/></svg>`; };
  const ms = S.milestones.filter((x) => sees(project(x.project))).sort((a, b) => a.due - b.due);
  // ---- KPI cards
  const kpis = `<section class="kp4">
    <a class="kp navy" href="#/reports"><small>Milestones delivered on time</small><b>${m.onTime} of ${m.delivered}</b><span class="kp-dots">${ms.map((x) => `<i class="${mStatus(x)}" title="${esc(x.name)} · ${M_LABEL[mStatus(x)]}"></i>`).join('')}</span><em>${m.delivered - m.onTime} late · ${ms.filter((x) => !x.deliveredAt).length} still to deliver</em></a>
    <a class="kp pearl" href="#/handoffs"><small>Average handoff wait</small><b>${dur(m.avgWait)}</b>${sparkLine(S.handoffs.filter((h) => hStatus(h) !== 'accepted').map(waitingMs).reverse(), '#8A5A2E')}<em>${m.openHandoffs} handoffs still open</em></a>
    <a class="kp steel" href="#/feed"><small>Blocker resolution time</small><b>${m.avgResolve == null ? 'None' : dur(m.avgResolve)}</b>${sparkLine(S.tasks.filter((t) => t.blocker?.resolvedAt).map((t) => t.blocker.resolvedAt - t.blocker.raisedAt), '#081C2D')}<em>${m.resolvedCount} blockers resolved</em></a>
    <a class="kp burg" href="#rep-cost"><small>Hours lost while blocked</small><b>${m.hoursLost} hours</b>${sparkLine(m.hoursTasks.map((t) => t.blockedHours), '#F3D9DE')}<em>across ${m.hoursTasks.length} tasks</em></a>
  </section>`;
  // ---- activity trend
  const W = 640, Hh = 220, px = (i) => 20 + (i / 9) * (W - 40), py = (v) => Hh - 24 - (v / maxDay) * (Hh - 60);
  const pts = perDay.map((v, i) => [px(i), py(v)]); let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2; d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`; }
  const total = perDay.reduce((x, y) => x + y, 0); const peak = perDay.indexOf(Math.max(...perDay));
  const trend = `<section class="rhero span8"><div class="rh-top"><div><h2>Team activity</h2><small>Updates from Slack, Jira, GitHub and Google Workspace</small></div><div class="rh-stats"><span><b>${total}</b><small>in ten days</small></span><span><b>${perDay[9]}</b><small>today</small></span><span><b>${dayLabel(days[peak])}</b><small>busiest day</small></span></div></div>
    <svg class="area" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DCEFE7" stop-opacity=".55"/><stop offset="1" stop-color="#DCEFE7" stop-opacity="0"/></linearGradient></defs>
      ${[0.25, 0.5, 0.75].map((g) => `<line x1="20" x2="${W - 20}" y1="${24 + g * (Hh - 60)}" y2="${24 + g * (Hh - 60)}" class="grid"/>`).join('')}
      <path d="${d} L${px(9)} ${Hh - 24} L${px(0)} ${Hh - 24} Z" fill="url(#ag)" class="area-fill"/><path d="${d}" class="area-line"/>
      ${pts.map(([x, y], i) => `<g class="apt ${i === 9 ? 'on' : ''}"><circle cx="${x}" cy="${y}" r="${i === 9 ? 6 : 4}"/><text x="${x}" y="${y - 14}" text-anchor="middle">${perDay[i]}</text></g>`).join('')}
      ${days.map((t, i) => `<text x="${px(i)}" y="${Hh - 4}" text-anchor="middle" class="ax">${i === 9 ? 'Today' : dayLabel(t)}</text>`).join('')}</svg></section>`;
  // ---- status funnel
  const stages = [['todo', 'Not started'], ['in_progress', 'In progress'], ['in_review', 'In review'], ['blocked', 'Blocked'], ['done', 'Completed']].map(([k, l]) => [k, l, all.filter((t) => t.status === k)]);
  const smx = Math.max(1, ...stages.map((x) => x[2].length));
  const funnel = `<section class="card rc span4"><div class="card-h"><h2>Pipeline of work</h2><small class="muted">${all.length} tasks from not started to completed</small></div>
    <div class="funnel">${stages.map(([k, l, ts], i) => `<a class="fn ${k}" href="#/feed" style="--w:${Math.max(26, (ts.length / smx) * 100)}%;--i:${i}"><span class="fn-bar"><b>${ts.length}</b>${l}</span><span class="fn-who">${avs([...new Set(ts.map((t) => t.owner))], 22)}</span></a>`).join('')}</div></section>`;
  // ---- handoff aging timeline
  const hs = S.handoffs.filter(sees).sort((a, b) => (a.submittedAt || a.expected) - (b.submittedAt || b.expected));
  const t0 = d0 - 6 * D, t1 = d0 + 4 * D; const xp = (t) => Math.max(0, Math.min(100, ((t - t0) / (t1 - t0)) * 100));
  const aging = `<section class="card rc span12"><div class="card-h"><h2>Handoff ageing</h2><small class="muted">When each handover started and how long it has been open · the dashed line marks the two-day review target</small></div>
    <div class="ag"><div class="ag-axis">${[...Array(11)].map((_, i) => { const t = t0 + i * D; return `<span style="left:${xp(t)}%">${t === d0 ? 'Today' : new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>`; }).join('')}</div>
    <i class="ag-now" style="left:calc(250px + (100% - 250px) * ${xp(now()) / 100})"></i><i class="ag-sla" style="left:calc(250px + (100% - 250px) * ${xp(now() - 2 * D) / 100})"></i>
    ${hs.map((h, i) => { const s = hStatus(h); const start = h.submittedAt || h.expected; const end = s === 'accepted' ? h.acceptedAt : now(); const fut = start > now();
      return `<a class="ag-row ${TONE[s]}" href="#/handoff/${h.id}" style="--i:${i}"><span class="ag-l"><b>${esc(h.deliverable)}</b><small>${esc(dept(h.from).name)} to ${esc(dept(h.to).name)}</small></span><span class="ag-track"><span class="ag-bar ${fut ? 'future' : ''}" style="left:${xp(Math.min(start, end))}%;width:${Math.max(1.5, xp(Math.max(start, end)) - xp(Math.min(start, end)))}%">${av(h.sender, 26)}<em>${fut ? `Due ${fmtDate(h.expected)}` : s === 'accepted' ? `Accepted in ${dur(h.acceptedAt - h.submittedAt)}` : `${HANDOFF_LABEL[s]} · ${dur(waitingMs(h))}`}</em>${av(h.receiver, 26)}</span></span></a>`; }).join('')}</div></section>`;
  // ---- punch card
  const punch = `<section class="card rc span7"><div class="card-h"><h2>When each team is active</h2><small class="muted">Updates per team over the last seven days · larger dots mean more updates</small></div>
    <div class="punch" style="--cols:${last7.length}"><span></span>${last7.map((t, i) => `<small class="hx">${i === 6 ? 'Today' : dayLabel(t)}</small>`).join('')}<small class="hx">Total</small>
    ${teams.map((dd, ri) => `<a class="hy" href="#/team?dept=${dd.id}">${av(dd.head, 24)}${esc(dd.name)}</a>${heat[ri].map((v, c) => `<span class="pdot-c"><i class="pdot" style="--s:${v ? 10 + (v / maxHeat) * 26 : 4}px;--i:${ri * 7 + c};--a:${v ? 0.35 + (v / maxHeat) * 0.65 : 0.15}" title="${esc(dd.name)} · ${v} ${v === 1 ? 'update' : 'updates'}"></i></span>`).join('')}<b class="ptot">${heat[ri].reduce((x, y) => x + y, 0)}</b>`).join('')}</div></section>`;
  // ---- cost of blockers lollipop
  const hm = Math.max(1, ...m.hoursTasks.map((t) => t.blockedHours));
  const cost = `<section class="card rc span5" id="rep-cost"><div class="card-h"><h2>Cost of blockers</h2><small class="muted">Hours recorded while each task was blocked</small></div>
    <div class="lolli">${m.hoursTasks.sort((a, b) => b.blockedHours - a.blockedHours).map((t, i) => `<a class="lp ${t.status === 'done' ? 'res' : 'open'}" href="#/task/${t.id}" style="--i:${i}"><span class="lp-l"><b>${esc(t.title)}</b><small>${t.status === 'done' ? 'Resolved' : 'Still blocked'} · ${esc(dept(t.dept).name)}</small></span><span class="lp-t"><i style="--w:${(t.blockedHours / hm) * 100}%"></i><span class="lp-h" style="--w:${(t.blockedHours / hm) * 100}%">${av(t.owner, 30)}</span></span><em>${t.blockedHours}h</em></a>`).join('')}</div></section>`;
  // ---- capacity
  const capTeam = r.q.cap || 'all';
  const people = S.users.filter((u) => u.dept && visibleDepts().includes(u.dept) && (capTeam === 'all' || u.dept === capTeam)).map((u) => { const ts = all.filter((t) => t.owner === u.id); return { u, open: ts.filter((t) => t.status !== 'done'), stuck: ts.filter((t) => ['blocked', 'at_risk'].includes(tCategory(t))).length, done: ts.filter((t) => t.status === 'done').length }; }).sort((a, b) => b.open.length - a.open.length || b.stuck - a.stuck);
  const cap = `<section class="card rc span12"><div class="card-h"><h2>Team capacity</h2><small class="muted">Each dot is one open task · burgundy dots are stuck</small></div>
    <div class="toolbar">${sel('cap', deptOpts('All teams'), capTeam, 'Team')}</div>
    <div class="capg">${people.map((x, i) => `<a class="capc ${x.stuck ? 'stk' : ''}" href="#/search?q=${encodeURIComponent(x.u.name)}&type=task" style="--i:${i}">${av(x.u.id, 46, x.stuck ? 'ring-bad' : 'ring')}<span class="cap-t"><b>${esc(x.u.name)}</b><small>${esc(x.u.title)}</small></span><span class="cap-dots">${[...Array(4)].map((_, k) => `<i class="${k < x.stuck ? 'stuck' : k < x.open.length ? 'open' : ''}"></i>`).join('')}</span><span class="cap-n"><b>${x.open.length}</b> open · ${x.done} completed</span></a>`).join('')}</div></section>`;
  return `${pageHead('Reports', 'Delivery performance calculated from the records in this workspace')}
  ${kpis}
  ${insightTables()}
  <div class="rgrid">${trend}${funnel}${aging}${cap}</div>
  <section class="card flush"><div class="card-h pad"><h2>Business outcomes</h2><small class="muted">Financial impact is shown only where it is recorded</small></div>
    <table class="tbl rtbl"><thead><tr><th>Outcome</th><th>Milestone</th><th>Due</th><th>Status</th><th>Financial impact</th></tr></thead><tbody>${S.outcomes.map((o) => { const x = milestone(o.milestone); return `<tr class="click" data-go="#/project/${x.project}"><td><b>${esc(o.title)}</b></td><td>${esc(x.name)}</td><td>${fmtDate(x.due)}</td><td><span class="pillst ${TONE[mStatus(x)]}">${M_LABEL[mStatus(x)]}</span></td><td class="muted">Not quantified</td></tr>`; }).join('')}</tbody></table></section>
  <section class="card flush"><div class="card-h pad"><h2>Action history</h2><small class="muted">${S.actions.length} actions taken in WorkRadar</small></div>${S.actions.length ? `<table class="tbl rtbl"><thead><tr><th>Person</th><th>Action</th><th>Work item</th><th>When</th></tr></thead><tbody>${S.actions.slice(0, 12).map((a) => `<tr><td><span class="who">${av(a.by, 30)}<b>${esc(user(a.by).name)}</b></span></td><td>${esc(a.text)}</td><td>${a.target ? link(a.target) : ''}</td><td class="nowrap">${fmtWhen(a.at)}</td></tr>`).join('')}</tbody></table>` : empty('No actions yet', 'Assign, complete or defer any work and it is recorded here.')}</section>`;
}

/* ---------- search ---------- */
function pageSearch(r) {
  const q = r.q.q || ''; const type = r.q.type || 'all'; const dp = r.q.dept || 'all';
  const res = search(q, type, dp).filter((x) => !x.key || sees(node(x.key)?.rec || {}));
  const groups = [['Task', 'Tasks'], ['Handoff', 'Handoffs'], ['Person', 'People'], ['Project', 'Projects']];
  const a = UI.ask[q]; const isQ = /\?$|^(why|what|who|which|how|when|is|are|can)\b/i.test(q.trim());
  const answer = !q || !isQ ? '' : !aiAvailable() ? `<section class="card answer"><div class="card-h"><h2>Answer</h2><span class="st neutral"><i></i>No AI model connected</span></div><p class="muted">Questions are answered by the AI assistant when it is available. The matching records are listed below.</p></section>`
    : !a || a.state === 'loading' ? `<section class="card answer"><div class="card-h"><h2>Answer</h2><small class="muted">The AI assistant is reading the records…</small></div><div class="skel"><i></i><i></i></div></section>`
    : a.state === 'error' ? `<section class="card answer err"><div class="card-h"><h2>Answer</h2></div><p class="ai-err">The AI assistant could not answer: ${esc(a.err)}.</p><button class="btn ghost sm" data-act="reask">Try again</button></section>`
    : `<section class="card answer"><div class="card-h"><h2>Answer</h2><small class="muted">Written by the AI assistant · checked against records</small></div><p class="summary">${esc(a.out.answer)}</p>${a.out.cites.length ? `<p class="cites">Based on ${a.out.cites.map((c) => { const k = findKey(c); return k ? link(k) : esc(c); }).join(', ')}</p>` : ''}</section>`;
  return `${pageHead('Search', q ? `${res.length} ${res.length === 1 ? 'result' : 'results'} for “${esc(q)}”` : 'Find any task, handoff, person or project, or ask a question about your team.')}
  <form class="bigsearch" data-form="search">${ic('search')}<input name="q" value="${esc(q)}" placeholder="Try “Core Web Vitals”, “Tvisha” or “Who is blocked?”" autofocus><button class="btn">Search</button></form>
  <div class="toolbar">${sel('type', [['all', 'Everything'], ['task', 'Tasks'], ['handoff', 'Handoffs'], ['person', 'People'], ['project', 'Projects']], type, 'Type')}${sel('dept', deptOpts(), dp, 'Department')}</div>
  ${answer}
  ${!q ? `<div class="suggest">${['Who is blocked?', 'Why might the location pages slip?', 'Larkspur', 'Tvisha', 'keyword map', 'content brief'].map((s) => `<button class="pill" data-act="try" data-q="${s}">${s}</button>`).join('')}</div>`
    : res.length ? groups.filter(([g]) => res.some((x) => x.type === g)).map(([g, label]) => `<section class="card flush"><div class="card-h pad"><h2>${label}</h2><small class="muted">${res.filter((x) => x.type === g).length}</small></div><ul class="results">${res.filter((x) => x.type === g).map((x) => `<li><a href="${x.key ? nodeHref(x.key) : `#/search?q=${encodeURIComponent(x.title)}&type=task`}">${x.uid ? av(x.uid, 34) : `<span class="rtype">${g}</span>`}<span><b>${esc(x.title)}</b><small>${esc(x.sub)}</small></span>${x.key && x.type !== 'Project' ? nSt(x.key) : ''}${ic('chev')}</a></li>`).join('')}</ul></section>`).join('')
    : isQ ? '' : empty('No matches', `Nothing matches “${q}”. Check the spelling, try a person’s name or search all departments.`, '<button class="btn ghost" data-act="clearf">Clear filters</button>', 'search')}`;
}
const findKey = (name) => { const t = S.tasks.find((x) => x.title === name); if (t) return `t:${t.id}`; const h = S.handoffs.find((x) => x.deliverable === name); if (h) return `h:${h.id}`; const p = S.projects.find((x) => x.name === name); if (p) return `p:${p.id}`; return null; };

/* ---------- notifications, settings ---------- */
function pageNotifications(r) {
  const f = r.q.show || 'all'; let ns = S.notifications.filter((n) => n.to === S.me).sort((a, b) => b.at - a.at);
  if (f === 'unread') ns = ns.filter((n) => !n.read);
  return `${pageHead('Notifications', 'Changes to work you own or follow.', '<button class="btn ghost sm" data-act="readall">Mark all as read</button>')}
  <div class="toolbar">${sel('show', [['all', 'All'], ['unread', 'Unread']], f, 'Show')}</div>
  <section class="card flush">${ns.length ? `<ul class="results notes">${ns.map((n) => `<li class="${n.read ? '' : 'unread'}"><a href="${nodeHref(n.target) || '#/'}" data-act="read" data-id="${n.id}"><span class="dot"></span><span><b>${esc(n.text)}</b><small>${fmtWhen(n.at)}${n.target ? ` · ${typeName(n.target)}` : ''}</small></span>${ic('chev')}</a></li>`).join('')}</ul>` : empty(f === 'unread' ? 'You are all caught up' : 'No notifications yet', 'Updates about your work appear here.', '', 'bell')}</section>`;
}
function pageSettings() {
  const wk = now() - 7 * D; const d0 = todayStart();
  const SRC = { gworkspace: ['Gmail', 'Google Sheets', 'Calendar', 'Drive'], jira: ['Jira'], slack: ['Slack'], github: ['GitHub'] };
  const BRAND = { gworkspace: '#1E7D45', jira: '#1F5FBF', slack: '#611F69', github: '#24292F' };
  const READS = {
    gworkspace: 'Client email from Cascade, meeting invites and the shared reporting sheets',
    jira: 'Task status, owners, due dates, blockers and handoff reviews from all seven team boards',
    slack: 'Team updates and blocker mentions in the SEO, web and client channels',
    github: 'Pull requests and releases on the nexora.com and client site repositories'
  };
  const FEEDS = {
    gworkspace: 'Overnight client replies, the day timeline and report figures',
    jira: 'Priority feed, blocked team members and launch progress',
    slack: 'Activity today and the daily briefing',
    github: 'Web tasks and handoffs that close when code ships'
  };
  const week = (id) => S.activity.filter((e) => e.at >= wk && SRC[id].includes(e.source)).length;
  const today = (id) => S.activity.filter((e) => e.at >= d0 && SRC[id].includes(e.source)).length + (id === 'gworkspace' ? S.schedule.length : 0);
  const mx = Math.max(1, ...S.integrations.map((i) => week(i.id)));
  const rolePeople = (rid) => S.users.filter((u) => !u.client && u.role === rid);
  const ACCESS = {
    admin: ['Every team, client and launch', 'Assign work, change dates, escalate, accept handoffs and manage connected tools', 'Nothing is restricted'],
    manager: ['Their own team and every handoff in or out of it', 'Assign work in their team, change dates, escalate and accept handoffs', 'Other teams’ tasks and connected tools'],
    member: ['Their own team’s work', 'Update and close their own tasks, raise blockers and send handoffs', 'Reassigning work, changing dates and escalating']
  };
  return `${pageHead('Settings', 'Where WorkRadar gets its information and who can change what.')}
  <section class="viewas2">${av(S.me, 56)}<div><h2>Viewing as ${esc(me().name)}</h2><p>${esc(S.roles.find((r) => r.id === me().role).name)} · ${esc(S.roles.find((r) => r.id === me().role).scope)}</p></div>
    <label class="sel"><span class="sel-box"><select data-act-change="viewas" aria-label="Switch person">${S.users.filter((u) => !u.client).map((u) => `<option value="${u.id}" ${u.id === S.me ? 'selected' : ''}>${esc(u.name)} · ${esc(u.title)}</option>`).join('')}</select>${ic('down')}</span></label></section>
  <section class="qt-wrap"><h2 class="qt-h">What each connected tool brings in</h2>
    <table class="qt"><thead><tr><th>Tool</th><th>What we read</th><th>What it powers</th><th>Last seven days</th><th>Connection</th></tr></thead><tbody>
    ${S.integrations.map((i, n) => `<tr style="--i:${n}" class="${i.connected ? '' : 'off'}"><th><span class="tool-n"><i style="background:${BRAND[i.id]}"></i>${esc(i.name)}</span><small class="tool-p">${i.parts.join(' · ')}</small></th>
      <td>${READS[i.id]}</td><td class="qt-change">${FEEDS[i.id]}</td>
      <td class="qt-g"><div class="gl-bars one"><span><i class="good" style="--w:${Math.max(6, (week(i.id) / mx) * 100)}%"></i><em>${week(i.id)} updates</em></span></div><small class="tool-t">${today(i.id)} ${today(i.id) === 1 ? 'item' : 'items'} today · synced ${fmtWhen(i.lastSync)}</small></td>
      <td>${i.connected ? '<b class="conn on">Connected</b>' : '<b class="conn">Disconnected</b>'}${can('integrations') ? `<span class="conn-a">${i.connected ? `<button class="btn ghost sm" data-act="isync" data-id="${i.id}">Sync now</button>` : ''}<button class="btn sm ${i.connected ? 'ghost' : ''}" data-act="intg" data-id="${i.id}">${i.connected ? 'Disconnect' : 'Connect'}</button></span>` : ''}</td></tr>`).join('')}
    </tbody></table>
    <p class="qt-note">Connections are simulated in this prototype. The data comes from the sample workspace.</p></section>
  <section class="qt-wrap"><h2 class="qt-h">Who can see and change what</h2>
    <table class="qt risk"><thead><tr><th>Role</th><th>People</th><th>Can see</th><th>Can change</th><th>Cannot change</th></tr></thead><tbody>
    ${S.roles.map((r, n) => { const ppl = rolePeople(r.id); return `<tr style="--i:${n}"><th><span class="qt-pill">${esc(r.name)}</span></th>
      <td><span class="qt-who">${avs(ppl.slice(0, 5).map((u) => u.id), 28)}<small>${ppl.length} ${ppl.length === 1 ? 'person' : 'people'}</small></span></td>
      <td>${ACCESS[r.id][0]}</td><td class="qt-change">${ACCESS[r.id][1]}</td><td>${ACCESS[r.id][2]}</td></tr>`; }).join('')}
    </tbody></table></section>
  <section class="qt-wrap"><h2 class="qt-h">Sign in history</h2>
    ${LOG().length ? `<table class="qt"><thead><tr><th>Date</th><th>Account</th><th>Signed in</th><th>Signed out</th><th>Time in WorkRadar</th></tr></thead><tbody>${[...LOG()].reverse().map((l, n) => `<tr style="--i:${n}"><th>${new Date(l.in).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</th><td>${esc(l.email)}</td><td>${fmtTime(l.in)}</td><td>${l.out ? fmtTime(l.out) : '<b class="conn on">Signed in now</b>'}</td><td class="qt-change">${(() => { const m = Math.max(1, Math.round(((l.out || Date.now()) - l.in) / 60000)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; })()}</td></tr>`).join('')}</tbody></table>` : '<p class="qt-note">No sign ins recorded yet.</p>'}</section>
  <section class="reset2"><div><h2>Reset the workspace</h2><p>Remove every action and comment and restore the starting data.</p></div><button class="btn pill" data-act="reset">Reset</button><button class="btn ghost light" data-act="signout">Sign out</button></section>`;
}
const notFound = () => empty('This item does not exist or you cannot see it', 'It may belong to a department outside your role, or the link is wrong.', '<a class="btn" href="#/">Back to the dashboard</a>', 'alert');

/* ---------- modals and toasts ---------- */
function modal(title, body, onOk, okLabel = 'Confirm', danger = false, sub = '') {
  $layer.innerHTML = `<div class="scrim" data-act="mclose"></div><div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="m-h"><div><h2>${esc(title)}</h2>${sub ? `<p class="muted">${sub}</p>` : ''}</div><button class="icon-btn" data-act="mclose" aria-label="Close">${ic('close')}</button></div><form data-form="modal">${body}<div class="m-f"><button type="button" class="btn ghost" data-act="mclose">Cancel</button><button class="btn ${danger ? 'danger' : ''}">${esc(okLabel)}</button></div></form></div>`;
  UI.onOk = onOk; $layer.querySelector('input:not([type=radio]),textarea,select')?.focus();
}
const closeModal = () => { $layer.innerHTML = ''; UI.onOk = null; };
function toast(text, undo) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `<span>${esc(text)}</span>${undo ? '<button>Undo</button>' : ''}`;
  if (undo) t.querySelector('button').onclick = () => { restore(undo); t.remove(); render(); toast('Undone'); };
  document.body.appendChild(t); setTimeout(() => t.remove(), undo ? 6000 : 3000);
}
const peopleOpts = (filter, selId) => S.users.filter(filter).map((u) => `<option value="${u.id}" ${u.id === selId ? 'selected' : ''}>${esc(u.name)} · ${esc(u.title)}</option>`).join('');
const dateVal = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function draftMessage(uid, f) {
  const n = node(f.key); const r = n.rec;
  const what = f.type === 'h' ? (hStatus(r) === 'submitted' ? `review ${r.deliverable} from ${dept(r.from).name}` : `get ${r.deliverable} over to ${dept(r.to).name}`) : `take ${r.title}`;
  const why = f.held.length ? ` ${f.held.length === 1 ? `${nodeName(f.held[0])} is` : `${f.held.length} items are`} waiting on it.` : '';
  const when = f.due < now() ? ' It is already past its date.' : ` It is due ${fmtRel(f.due)}.`;
  return `Hi ${first(uid)}, could you ${what}?${why}${when} Let me know if anything is in the way.`;
}
const OPEN = {
  assign(key) {
    const f = feedItem(key); const n = node(key); const isH = n.type === 'h';
    const deptId = isH ? (hStatus(n.rec) === 'submitted' ? n.rec.to : n.rec.from) : n.rec.dept;
    const load = (u) => S.tasks.filter((t) => t.owner === u && t.status !== 'done').length;
    const cands = S.users.filter((u) => u.dept === deptId && u.id !== f.owner).sort((a, b) => load(a.id) - load(b.id));
    const others = S.users.filter((u) => u.dept && u.dept !== deptId && u.id !== f.owner);
    const pick = cands[0]?.id || others[0].id;
    modal(isH ? `Who should act on ${n.rec.deliverable}?` : `Assign ${n.rec.title}`, `
      <p class="label">Suggested from ${esc(dept(deptId).name)}</p>
      <div class="cands">${cands.map((u, i) => `<label class="cand"><input type="radio" name="u" value="${u.id}" ${i === 0 ? 'checked' : ''}>${av(u.id, 36)}<span><b>${esc(u.name)}</b><small>${esc(u.title)}</small></span><em>${load(u.id)} open</em>${i === 0 ? '<span class="tag info">Lightest load</span>' : ''}</label>`).join('') || '<p class="muted">Nobody else in this department.</p>'}</div>
      <label class="sel full"><span>Or someone else</span><span class="sel-box"><select name="other"><option value="">Choose a person</option>${peopleOpts((u) => others.includes(u), null)}</select>${ic('down')}</span></label>
      <label class="msg"><span>Slack message <small class="muted">· drafted by WorkRadar, edit before sending</small></span><textarea name="msg" rows="3">${esc(draftMessage(pick, f))}</textarea></label>
      <label class="checkline"><input type="checkbox" name="send" checked>Send this message when I assign</label>`,
      (fd) => { const uid = fd.get('other') || fd.get('u'); if (!uid) return false; const msg = fd.get('msg').trim().replace(new RegExp(`^Hi ${first(pick)}`), `Hi ${first(uid)}`); const u0 = snap(); isH ? act.assignHandoff(n.id, uid) : act.assign(n.id, uid); if (fd.get('send') && msg) act.message(uid, key, msg); toast(`Assigned to ${user(uid).name}${fd.get('send') ? ' and message sent' : ''}`, u0); }, 'Assign', false,
      `Owner now: ${esc(user(f.owner)?.name || 'nobody')}`);
    $layer.querySelectorAll('input[name=u],select[name=other]').forEach((el) => el.addEventListener('change', () => { const fd = new FormData($layer.querySelector('form')); const uid = fd.get('other') || fd.get('u'); $layer.querySelector('textarea[name=msg]').value = draftMessage(uid, f); }));
  },
  done(key) {
    const n = node(key);
    if (n.type === 'h') { const h = n.rec; return modal(`Accept ${h.deliverable}?`, `<p>Confirm each acceptance criterion. Accepting the handoff releases the work that depends on it.</p>${h.criteria.map((c, i) => `<label class="checkline"><input type="checkbox" name="c${i}" required>${esc(c)}</label>`).join('')}`, () => { const u0 = snap(); act.accept(h.id); toast('Handoff accepted', u0); }, 'Accept handoff'); }
    const t = n.rec; const dn = directOut(key);
    modal(`Mark ${t.title} as complete?`, `<p>${t.blocker && !t.blocker.resolvedAt ? 'Its open blocker will be marked resolved. ' : ''}${dn.length ? `${dn.map(nodeName).join(', ')} can then move.` : 'Nothing else waits on it.'}</p>`, () => { const u0 = snap(); act.close(t.id); toast('Marked complete', u0); }, 'Mark complete');
  },
  snooze(key) {
    const f = feedItem(key); const dueToday = f.due < now() || new Date(f.due).toDateString() === new Date().toDateString();
    modal(`Defer ${f.title}`, `<p class="muted">It leaves today’s priorities and returns automatically.</p><div class="opts">
      <label class="opt"><input type="radio" name="m" value="change" checked><span><b>Until there is a new update</b><small>Returns when anyone posts an update on it</small></span></label>
      <label class="opt"><input type="radio" name="m" value="later"><span><b>For three hours</b><small>Returns at ${fmtTime(now() + 3 * H)}</small></span></label>
      <label class="opt ${dueToday ? 'disabled' : ''}"><input type="radio" name="m" value="tomorrow" ${dueToday ? 'disabled' : ''}><span><b>Until 9:00 AM tomorrow</b><small>${dueToday ? 'Not available for work due today or overdue' : 'Returns at the start of tomorrow'}</small></span></label></div>`,
      (fd) => { const u0 = snap(); act.snooze(key, fd.get('m')); toast('Deferred', u0); }, 'Defer');
  },
  update(key) { const n = node(key); const to = n.type === 'h' ? actor(n.rec) : n.rec.owner; modal('Request an update', `<p>On <b>${esc(nodeName(key))}</b></p><label class="sel full"><span>From</span><span class="sel-box"><select name="u">${peopleOpts((u) => u.dept, to)}</select>${ic('down')}</span></label><label class="msg"><span>Note</span><textarea name="note" rows="3" placeholder="What do you need to know?"></textarea></label>`, (f) => { act.requestUpdate(key, f.get('u'), f.get('note').trim()); toast('Update requested'); }, 'Send request'); },
  submit(id) { const h = handoff(id); modal(`Submit ${h.deliverable}`, `<p>${esc(dept(h.to).name)} will review it against:</p><ul class="crit">${h.criteria.map((c) => `<li><i></i>${esc(c)}</li>`).join('')}</ul><label class="msg"><span>Note for ${esc(first(h.receiver))}</span><textarea name="note" rows="2"></textarea></label>`, (f) => { const u0 = snap(); act.submit(id, f.get('note').trim()); toast('Deliverable submitted', u0); }, 'Submit'); },
  changes(id) { const h = handoff(id); modal(`Request changes on ${h.deliverable}`, `<label class="msg"><span>What needs to change</span><textarea name="reason" rows="4" required minlength="10" placeholder="Be specific so ${esc(first(h.sender))} can fix it in one pass"></textarea></label>`, (f) => { const u0 = snap(); act.requestChanges(id, f.get('reason').trim()); toast('Changes requested', u0); }, 'Send back'); },
  block(id) { const t = task(id); modal(`Flag a blocker on ${t.title}`, `<label class="msg"><span>What is blocking the work</span><textarea name="text" rows="3" required minlength="8"></textarea></label>`, (f) => { const u0 = snap(); act.raiseBlocker(id, f.get('text').trim()); toast('Blocker flagged', u0); }, 'Flag blocker', true); },
  escalate(id) { const t = task(id); modal(`Escalate the blocker on ${t.title}?`, `<div class="callout bad"><div><p>${esc(t.blocker.text)}</p></div></div><label class="sel full"><span>Escalate to</span><span class="sel-box"><select name="u">${peopleOpts((u) => u.role !== 'member' && u.id !== t.owner, dept(t.dept).head === S.me ? 'elena' : dept(t.dept).head)}</select>${ic('down')}</span></label><label class="msg"><span>Decision you need</span><textarea name="note" rows="2"></textarea></label>`, (f) => { const u0 = snap(); act.escalate(id, f.get('u'), f.get('note').trim()); toast('Blocker escalated', u0); }, 'Escalate', true); },
  resolve(id) { const t = task(id); modal(`Resolve the blocker on ${t.title}`, `<div class="callout bad"><div><p>${esc(t.blocker.text)}</p></div></div><label class="msg"><span>How was it resolved</span><textarea name="note" rows="2" required></textarea></label>`, (f) => { const u0 = snap(); act.resolve(id, f.get('note').trim()); toast('Blocker resolved', u0); }, 'Resolve'); },
  due(key) { const n = node(key); const cur = n.type === 'h' ? n.rec.expected : n.rec.due; modal(`Change the date for ${nodeName(key)}`, `<label class="msg"><span>New date</span><input type="date" name="d" value="${dateVal(cur)}" required></label><label class="msg"><span>Reason</span><textarea name="r" rows="2" required></textarea></label>`, (f) => { const u0 = snap(); act.changeDue(key, new Date(`${f.get('d')}T18:00`).getTime(), f.get('r').trim()); toast('Date changed', u0); }, 'Change date'); },
  create(pid) {
    const people = S.users.filter((u) => u.dept && visibleDepts().includes(u.dept)); const ms = S.milestones.filter((m) => m.project === pid && !m.deliveredAt);
    modal('New task', `<label class="msg"><span>Title</span><input name="title" required placeholder="What needs to be done"></label>
      <div class="row2"><label class="sel full"><span>Owner</span><span class="sel-box"><select name="owner">${people.map((u) => `<option value="${u.id}">${esc(u.name)}</option>`).join('')}</select>${ic('down')}</span></label><label class="sel full"><span>Milestone</span><span class="sel-box"><select name="milestone">${ms.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}<option value="">None</option></select>${ic('down')}</span></label></div>
      <div class="row2"><label class="sel full"><span>Priority</span><span class="sel-box"><select name="priority"><option value="high">High</option><option value="medium" selected>Medium</option><option value="low">Low</option></select>${ic('down')}</span></label><label class="msg"><span>Due</span><input type="date" name="due" value="${dateVal(now() + 5 * D)}" required></label></div>`,
      (f) => { const t = act.createTask({ title: f.get('title').trim(), project: pid, milestone: f.get('milestone') || null, owner: f.get('owner'), priority: f.get('priority'), due: new Date(`${f.get('due')}T18:00`).getTime() }); toast(`Created and assigned to ${user(t.owner).name}`); UI.after = `#/task/${t.id}`; }, 'Create task');
  }
};
function runInsight(i) {
  const a = i.action; const n = node(a.key);
  if (a.type === 'review') return can('review', n.rec) ? OPEN.done(a.key) : go(nodeHref(a.key));
  if (a.type === 'escalate') return n.rec.blocker && !n.rec.blocker.resolvedAt ? OPEN.escalate(n.id) : go(nodeHref(a.key));
  if (a.type === 'resolve') return OPEN.resolve(n.id);
  if (a.type === 'request_update') return OPEN.update(a.key);
  go(nodeHref(a.key));
}

/* ---------- AI calls ---------- */
async function runBrief() {
  UI.brief = { state: 'loading' }; render();
  try { UI.brief = { state: 'ok', out: await writeBrief(briefFacts(insights())) }; } catch (e) { UI.brief = { state: 'error', err: e.message }; }
  render();
}
async function runClassify() {
  UI.cls = { ...UI.cls, state: 'loading' }; render();
  try { const items = S.tasks.filter((t) => t.blocker && !t.blocker.resolvedAt).map((t) => ({ id: t.id, task: t.title, update: t.blocker.text })); const res = await classifyBlockers(items); UI.cls = { state: 'ok', out: Object.fromEntries(res.map((x) => [x.id, x])) }; }
  catch (e) { UI.cls = { state: 'error', out: {}, err: e.message }; }
  render();
}
async function runAsk(q) {
  UI.ask[q] = { state: 'loading' };
  try { const facts = briefFacts(insights()); facts.records = feed({ includeSnoozed: true }).map((f) => ({ name: f.title, owner: user(f.owner).name, status: f.status, due: fmtDate(f.due), reasons: f.reasons })); facts.blocked = blockedPeople().map((b) => ({ person: user(b.uid).name, task: b.task.title, reason: b.reason, waitingOn: b.on.map((x) => user(x).name) }));
    UI.ask[q] = { state: 'ok', out: await askRecords(q, facts) }; } catch (e) { UI.ask[q] = { state: 'error', err: e.message }; }
  if (route().name === 'search' && route().q.q === q) render();
}

/* ---------- render and events ---------- */

const LOG = () => { try { return JSON.parse(localStorage.getItem('wr-log') || '[]'); } catch (x) { return []; } };
const saveLog = (l) => { try { localStorage.setItem('wr-log', JSON.stringify(l.slice(-20))); } catch (x) { /* ignore */ } };
function pageSignin() {
  const up = UI.signup;
  return `<div class="auth">
    <section class="auth-ph">
      <span class="wm auth-wm">WorkRadar</span>
      <img class="auth-main" src="img/team/lineup.jpg" alt="The Nexora marketing team">
      <div class="auth-cap"><h2>Know what needs your decision before the day begins</h2>
      <p>WorkRadar reads your team’s tools overnight and ranks the work that moves organic growth today.</p></div>
      <div class="auth-row"><img src="img/team/award.jpg" alt=""><img src="img/team/review.jpg" alt=""><img src="img/team/pair.jpg" alt=""></div>
    </section>
    <section class="auth-f"><form data-form="signin" class="auth-card">
      <p class="auth-k">Nexora Technologies</p><h1>${up ? 'Create your account' : 'Sign in to WorkRadar'}</h1>
      <p class="auth-s">${up ? 'Use your work email so we can match you to your team.' : 'Welcome back. Pick up where your team left off.'}</p>
      <button type="submit" class="btn g-btn" name="sso" value="google">Continue with Google Workspace</button>
      <div class="auth-or"><span>or use your work email</span></div>
      ${up ? '<label class="auth-l">Full name<input name="name" value="Elena Shekhawat" autocomplete="name"></label>' : ''}
      <label class="auth-l">Work email<input name="email" type="email" value="elena@nexora.co" autocomplete="email"></label>
      <label class="auth-l">Password<input name="pw" type="password" value="workradar" autocomplete="${up ? 'new-password' : 'current-password'}"></label>
      ${up ? `<label class="auth-l">Team<select name="team">${S.departments.map((d) => `<option>${esc(d.name)}</option>`).join('')}<option selected>Marketing leadership</option></select></label>` : ''}
      <button type="submit" class="btn auth-go">${up ? 'Create account' : 'Sign in'}</button>
      <p class="auth-sw">${up ? 'Already have an account?' : 'New to WorkRadar?'} <button type="button" class="lnk" data-act="authmode">${up ? 'Sign in' : 'Create an account'}</button></p>
      <p class="auth-n">Prototype sign-in. Any details work and nothing leaves this browser.</p>
    </form></section></div>`;
}
function render() {
  const r = route(); let body;
  if (r.name === 'signin') { $root.innerHTML = pageSignin(); document.title = 'Sign in · WorkRadar'; window.scrollTo(0, 0); return; }
  try {
    body = ({ dashboard: pageDashboard, feed: pageFeed, handoffs: pageHandoffs, team: pageTeam, brief: pageBrief, reports: pageReports, search: pageSearch, notifications: pageNotifications, settings: pageSettings }[r.name]
      || { handoff: () => pageItem('h', r.id), task: () => pageItem('t', r.id), project: () => pageProject(r.id) }[r.name] || notFound)(r);
  } catch (e) { console.error(e); body = empty('Something went wrong on this page', e.message, '<a class="btn" href="#/">Back to the dashboard</a>', 'alert'); }
  UI.anim = !UI.keepScroll;
  const y = UI.keepScroll ? window.scrollY : 0; UI.keepScroll = false;
  $root.innerHTML = shell(body, r); document.title = `WorkRadar · ${S.company.name}`;
  window.scrollTo(0, y);
  if (UI.anim) document.querySelectorAll('[data-count]').forEach((el) => { const n = +el.dataset.count; if (!n) return; const t0 = performance.now(); const step = (t) => { const p = Math.min(1, (t - t0) / 700); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }; el.textContent = '0'; requestAnimationFrame(step); });
  if (r.name === 'search' && r.q.q && aiAvailable() && /\?$|^(why|what|who|which|how|when|is|are|can)\b/i.test(r.q.q.trim()) && !UI.ask[r.q.q]) runAsk(r.q.q).then(() => {});
}
function after(fn) { const res = fn(); if (res === false) return; closeModal(); UI.keepScroll = true; if (UI.after) { const h = UI.after; UI.after = null; go(h); } else render(); }

document.addEventListener('click', (e) => {
  const g = e.target.closest('[data-go]'); if (g && !e.target.closest('a,button')) { go(g.dataset.go); return; }
  if (!e.target.closest('.tippop,.hot')) document.querySelector('.tippop')?.remove();
  const el = e.target.closest('[data-act]'); if (!el) { if (UI.side && !e.target.closest('.side')) { UI.side = false; render(); } return; }
  const a = el.dataset.act; const d = el.dataset;
  const map = {
    side: () => { UI.side = !UI.side; UI.keepScroll = true; render(); },
    authmode: () => { UI.signup = !UI.signup; render(); },
    signout: () => { const l = LOG(); if (l.length && !l[l.length - 1].out) { l[l.length - 1].out = Date.now(); saveLog(l); } try { localStorage.removeItem('wr-session'); } catch (x) { /* ignore */ } UI.signup = false; go('#/signin'); },
    mclose: () => closeModal(),
    clearf: () => { const r = route(); location.hash = location.hash.split('?')[0] + (r.name === 'search' && r.q.q ? `?q=${encodeURIComponent(r.q.q)}` : ''); },
    hfilter: () => setQ({ status: route().q.status === d.s ? 'all' : d.s }),
    assign: () => OPEN.assign(d.key), done: () => OPEN.done(d.key), snooze: () => OPEN.snooze(d.key),
    unsnooze: () => { const u0 = snap(); act.unsnooze(d.key); UI.keepScroll = true; render(); toast('Restored to the priority feed', u0); },
    'm-create': () => OPEN.create(d.project),
    tour: () => tourStep(0), tournext: () => tourStep(UI.tour + 1), tourback: () => tourStep(UI.tour - 1), tourend: () => tourStep(null),
    hot: () => showTip(el), tipclose: () => document.querySelector('.tippop')?.remove(),
    'm-update': () => OPEN.update(d.key), 'm-escalate': () => OPEN.escalate(d.id),
    chip: () => { UI.chip[d.g] = d.v; UI.keepScroll = true; render(); },
    ev: () => { UI.ev.has(d.id) ? UI.ev.delete(d.id) : UI.ev.add(d.id); UI.keepScroll = true; render(); },
    ins: () => { const i = insights().find((x) => x.id === d.id); if (i) runInsight(i); },
    'brief-ai': () => runBrief(), 'cls-ai': () => runClassify(),
    reask: () => { const q = route().q.q; delete UI.ask[q]; render(); },
    try: () => go(`#/search?q=${encodeURIComponent(d.q)}`),
    readall: () => { act.readAll(); render(); },
    read: () => { const n = S.notifications.find((x) => x.id === d.id); if (n) { n.read = true; save(); } return 'pass'; },
    intg: () => { const i = S.integrations.find((x) => x.id === d.id); if (i.connected) modal(`Disconnect ${i.name}?`, `<p>Items from ${esc(i.name)} stay in WorkRadar and show their last update.</p>`, () => { act.toggleIntegration(d.id); toast(`${i.name} disconnected`); }, 'Disconnect', true); else { act.toggleIntegration(d.id); render(); toast(`${i.name} connected`); } },
    isync: () => { act.syncIntegration(d.id); UI.keepScroll = true; render(); toast('Synced'); },
    reset: () => modal('Reset the workspace?', '<p>Every action, comment and change is removed and the starting data is restored.</p>', () => { reset(); UI.brief = { state: 'idle' }; UI.cls = { state: 'idle', out: {} }; toast('Workspace reset'); }, 'Reset', true)
  };
  if (map[a]) { const res = map[a](); if (res !== 'pass') e.preventDefault(); }
});
document.addEventListener('change', (e) => {
  const f = e.target.closest('[data-filter]'); if (f) { setQ({ [f.dataset.filter]: f.value }); return; }
  const c = e.target.closest('[data-act-change]'); if (!c) return; const k = c.dataset.actChange;
  if (k === 'viewas') { act.viewAs(c.value); UI.brief = { state: 'idle' }; toast(`Now viewing as ${user(c.value).name}`); render(); }
  if (k === 'nav') { go(c.value); return; }
  if (k === 'cardstatus') { const key = c.dataset.key; const t = node(key).rec; const v = c.value;
    if (v === 'done') { c.value = t.status; return OPEN.done(key); }
    if (v === 'blocked') { c.value = t.status; return OPEN.block(t.id); }
    const u0 = snap(); act.setStatus(t.id, v); UI.keepScroll = true; render(); toast(`Moved to ${TASK_LABEL[v]}`, u0); return; }
  if (k === 'my') { act.toggleMy(c.dataset.id); UI.keepScroll = true; render(); }
  if (k === 'tool') { UI.tool = c.value; UI.keepScroll = true; render(); }
  if (k === 'more') {
    const v = c.value; const key = c.dataset.key; const id = key.split(':')[1]; const tid = c.dataset.task; c.value = '';
    ({ 'm-submit': () => OPEN.submit(id), 'm-changes': () => OPEN.changes(id), 'm-update': () => OPEN.update(key), 'm-block': () => OPEN.block(id), 'm-escalate': () => OPEN.escalate(tid), 'm-resolve': () => OPEN.resolve(tid), 'm-due': () => OPEN.due(key) })[v]?.();
  }
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
  const fd = new FormData(f); const k = f.dataset.form;
  if (k === 'gsearch' || k === 'search' || k === 'ask') { const q = (fd.get('q') || '').trim(); go(q ? `#/search?q=${encodeURIComponent(q)}` : '#/search'); return; }
  if (k === 'comment') { const t = (fd.get('text') || '').trim(); if (!t) return; act.comment(f.dataset.key, t); UI.keepScroll = true; render(); toast('Comment posted'); return; }
  if (k === 'signin') { saveLog([...LOG(), { in: Date.now(), out: null, email: fd.get('email') || 'Google Workspace' }]); try { localStorage.setItem('wr-session', '1'); } catch (x) { /* ignore */ } UI.signup = false; go('#/'); return; }
  if (k === 'modal' && UI.onOk) { const fn = UI.onOk; after(() => fn(fd)); }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $layer.innerHTML) closeModal(); if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); document.querySelector('.gsearch input')?.focus(); } });
window.addEventListener('hashchange', () => { UI.side = false; closeModal(); document.querySelector('.tippop')?.remove(); render(); });
(() => { let signed = true; try { signed = !!localStorage.getItem('wr-session'); } catch (x) { /* storage blocked */ } if (!signed && (location.hash === '' || location.hash === '#/' || location.hash === '#')) { location.hash = '#/signin'; return; } render(); })();

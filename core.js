// State, derived delivery logic, rules for insights and every manager action.
import { buildSeed } from './seed.js';

const KEY = 'workradar-nexora-v9';
export let S;
export function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) { S = JSON.parse(raw); if (S.version === 9) return; } } catch (e) { /* storage unavailable */ }
  S = buildSeed();
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable */ } }
export function reset() { S = buildSeed(); save(); }

/* ---------- lookups ---------- */
export const H = 3600e3, D = 24 * H;
export const now = () => Date.now();
export const user = (id) => S.users.find((u) => u.id === id);
export const dept = (id) => S.departments.find((d) => d.id === id);
export const project = (id) => S.projects.find((p) => p.id === id);
export const milestone = (id) => S.milestones.find((m) => m.id === id);
export const task = (id) => S.tasks.find((t) => t.id === id);
export const handoff = (id) => S.handoffs.find((h) => h.id === id);
export const me = () => user(S.me);
export const first = (id) => (user(id)?.name || '').split(' ')[0];
export function node(key) {
  const [type, id] = key.split(':');
  const rec = type === 't' ? task(id) : type === 'h' ? handoff(id) : type === 'm' ? milestone(id) : type === 'p' ? project(id) : null;
  return rec ? { type, id, key, rec } : null;
}
export function nodeName(key) {
  const n = node(key); if (!n) return 'Unknown record';
  return n.type === 'h' ? n.rec.deliverable : n.rec.title || n.rec.name;
}
export function nodeHref(key) {
  const [type, id] = key.split(':');
  return { t: `#/task/${id}`, h: `#/handoff/${id}`, m: `#/project/${milestone(id)?.project}`, p: `#/project/${id}` }[type];
}

/* ---------- status ---------- */
export const HANDOFF_LABEL = { awaiting: 'Not yet sent', submitted: 'Awaiting review', changes: 'Changes requested', accepted: 'Accepted', blocked: 'Blocked', overdue: 'Overdue' };
export const TASK_LABEL = { todo: 'Not started', in_progress: 'In progress', in_review: 'In review', blocked: 'Blocked', done: 'Completed' };

export function hStatus(h) {
  if (h.status === 'accepted' || h.status === 'changes' || h.status === 'blocked') return h.status;
  if (h.status === 'submitted') return 'submitted';
  return h.expected < now() ? 'overdue' : 'awaiting';
}
export function waitingMs(h) {
  const s = hStatus(h);
  if (s === 'accepted') return h.submittedAt ? h.acceptedAt - h.submittedAt : 0;
  if (s === 'submitted') return now() - h.submittedAt;
  if (s === 'changes') return now() - h.changes.at;
  return Math.max(0, now() - h.expected);
}
export const overdue = (t) => t.status !== 'done' && t.due < now();

// A node is a problem when it holds up other work.
export function problem(key) {
  const n = node(key); if (!n) return null;
  if (n.type === 't') {
    const t = n.rec;
    if (t.status === 'done') return null;
    if (t.status === 'blocked') return 'blocked';
    if (overdue(t)) return 'overdue';
    return null;
  }
  if (n.type === 'h') {
    const s = hStatus(n.rec);
    if (s === 'blocked' || s === 'overdue' || s === 'changes') return s;
    if (s === 'submitted' && waitingMs(n.rec) > 2 * D) return 'waiting';
    return null;
  }
  return null;
}

/* ---------- dependency graph ---------- */
const outs = (k) => S.dependencies.filter((d) => d.from === k).map((d) => d.to);
const ins = (k) => S.dependencies.filter((d) => d.to === k).map((d) => d.from);
function walk(start, next) {
  const seen = new Set(); const q = [...next(start)];
  while (q.length) { const k = q.shift(); if (seen.has(k)) continue; seen.add(k); q.push(...next(k)); }
  return [...seen];
}
export const downstream = (k) => walk(k, outs);
export const upstream = (k) => walk(k, ins);
export const directIn = ins, directOut = outs;
// Every node connected to k in either direction, for the chain diagram.
export function chain(k) {
  const set = new Set([k]); const q = [k];
  while (q.length) { const x = q.shift(); for (const y of [...outs(x), ...ins(x)]) if (!set.has(y)) { set.add(y); q.push(y); } }
  return [...set];
}
// The original blockers: problems upstream of k that have no problem upstream of themselves.
export function roots(k) {
  const ups = [k, ...upstream(k)].filter((x) => problem(x));
  return ups.filter((x) => !upstream(x).some((y) => problem(y)));
}
export function delayedByDependency(t) {
  if (t.status === 'done') return false;
  return upstream(`t:${t.id}`).some((k) => problem(k));
}

/* ---------- milestones, projects, departments ---------- */
export function mStatus(m) {
  if (m.deliveredAt) return m.deliveredAt <= m.due ? 'delivered' : 'late';
  if (m.due < now()) return 'overdue';
  const keys = [...S.tasks.filter((t) => t.milestone === m.id).map((t) => `t:${t.id}`), ...upstream(`m:${m.id}`)];
  const probs = [...new Set(keys)].filter((k) => problem(k));
  return probs.length ? 'at_risk' : 'on_track';
}
export const M_LABEL = { delivered: 'Delivered on time', late: 'Delivered late', overdue: 'Overdue', at_risk: 'At risk', on_track: 'On track' };
export function mReasons(m) {
  const r = roots(`m:${m.id}`);
  const extra = S.tasks.filter((t) => t.milestone === m.id && problem(`t:${t.id}`) && !upstream(`t:${t.id}`).some((y) => problem(y))).map((t) => `t:${t.id}`);
  return [...new Set([...r, ...extra])];
}
export function pStatus(p) {
  const ms = S.milestones.filter((m) => m.project === p.id).map(mStatus);
  if (ms.includes('overdue')) return 'overdue';
  if (ms.includes('at_risk')) return 'at_risk';
  if (ms.every((s) => s === 'delivered' || s === 'late')) return 'delivered';
  return 'on_track';
}
export function tCategory(t) {
  if (t.status === 'done') return 'done';
  if (t.status === 'blocked') return 'blocked';
  if (overdue(t) || delayedByDependency(t)) return 'at_risk';
  return 'on_track';
}
export function deptHealth(id) {
  const ts = S.tasks.filter((t) => t.dept === id);
  const c = { done: 0, on_track: 0, at_risk: 0, blocked: 0 };
  ts.forEach((t) => c[tCategory(t)]++);
  return { ...c, total: ts.length };
}

/* ---------- permissions ---------- */
export function can(action, rec) {
  const u = me(); const role = S.roles.find((r) => r.id === u.role);
  if (u.role === 'admin') return true;
  const own = rec && (rec.owner === u.id || rec.sender === u.id || rec.receiver === u.id);
  const inDept = rec && (rec.dept === u.dept || rec.from === u.dept || rec.to === u.dept);
  if (action === 'review') return rec && (rec.receiver === u.id || (u.role === 'manager' && rec.to === u.dept));
  if (action === 'submit') return rec && (rec.sender === u.id || (u.role === 'manager' && rec.from === u.dept));
  if (u.role === 'manager') return role.can.includes(action) && (!rec || inDept);
  if (action === 'resolve' || action === 'close') return own;
  return role.can.includes(action) && (!rec || inDept || own);
}
export function visibleDepts() { const u = me(); return u.role === 'admin' ? S.departments.map((d) => d.id) : [u.dept]; }
export const sees = (rec) => { const v = visibleDepts(); return v.includes(rec.dept) || v.includes(rec.from) || v.includes(rec.to) || (rec.depts || []).some((d) => v.includes(d)); };

/* ---------- actions ---------- */
let seq = 0;
const id = (p) => `${p}${Date.now().toString(36)}${(++seq).toString(36)}`;
function log(type, target, text, extra = {}) {
  const ev = { id: id('e'), at: now(), actor: S.me, source: 'WorkRadar', target, text, kind: type };
  S.activity.unshift(ev);
  S.actions.unshift({ id: id('a'), at: ev.at, by: S.me, type, target, text, ...extra });
  return ev;
}
function notify(to, text, target) {
  [...new Set(to)].filter((x) => x && x !== S.me).forEach((u) => S.notifications.unshift({ id: id('n'), at: now(), to: u, text, target, read: false }));
  if (to.includes('elena') || S.me !== 'elena') S.notifications.unshift({ id: id('n'), at: now(), to: S.me, text, target, read: false });
}
const done = () => { save(); return true; };

export const act = {
  assign(tid, uid) {
    const t = task(tid); const prev = t.owner; t.owner = uid; t.dept = user(uid).dept || t.dept;
    const verb = prev ? 'Reassigned' : 'Assigned';
    log(prev ? 'reassign' : 'assign', `t:${tid}`, `${verb} ${t.title} to ${user(uid).name}${prev ? ` from ${user(prev).name}` : ''}.`);
    notify([uid, prev], `${first(S.me)} ${verb.toLowerCase()} ${t.title} to ${first(uid)}.`, `t:${tid}`); return done();
  },
  createTask(f) {
    const t = { id: id('t'), title: f.title, project: f.project, milestone: f.milestone || null, dept: user(f.owner).dept, owner: f.owner, status: 'todo', priority: f.priority, due: f.due, created: now(), doneAt: null, blocker: null, blockedHours: 0 };
    S.tasks.push(t);
    if (f.feeds) S.dependencies.push({ id: `t:${t.id}>${f.feeds}`, from: `t:${t.id}`, to: f.feeds });
    else if (t.milestone) S.dependencies.push({ id: `t:${t.id}>m:${t.milestone}`, from: `t:${t.id}`, to: `m:${t.milestone}` });
    log('create', `t:${t.id}`, `Created ${t.title} and assigned it to ${user(f.owner).name}.`);
    notify([f.owner], `${first(S.me)} assigned you ${t.title}.`, `t:${t.id}`); save(); return t;
  },
  requestUpdate(key, to, note) {
    log('request_update', key, `Asked ${user(to).name} for an update on ${nodeName(key)}${note ? `: ${note}` : '.'}`);
    notify([to], `${first(S.me)} asked for an update on ${nodeName(key)}.`, key); return done();
  },
  submit(hid, note) {
    const h = handoff(hid); h.status = 'submitted'; h.submittedAt = now(); h.changes = null;
    log('submit', `h:${hid}`, `Submitted ${h.deliverable} to ${dept(h.to).name}${note ? `: ${note}` : '.'}`);
    notify([h.receiver], `${h.deliverable} was submitted for your review.`, `h:${hid}`); return done();
  },
  accept(hid) {
    const h = handoff(hid); h.status = 'accepted'; h.acceptedAt = now();
    const src = task(h.task); if (src && src.status !== 'done') { src.status = 'done'; src.doneAt = now(); }
    log('accept', `h:${hid}`, `Accepted ${h.deliverable} from ${dept(h.from).name}.`);
    notify([h.sender], `${h.deliverable} was accepted.`, `h:${hid}`); return done();
  },
  requestChanges(hid, reason) {
    const h = handoff(hid); h.status = 'changes'; h.changes = { reason, by: S.me, at: now() };
    log('changes', `h:${hid}`, `Requested changes on ${h.deliverable}: ${reason}`);
    notify([h.sender], `Changes requested on ${h.deliverable}.`, `h:${hid}`); return done();
  },
  raiseBlocker(tid, text) {
    const t = task(tid); t.status = 'blocked'; t.blocker = { text, raisedAt: now(), raisedBy: S.me, category: classify(text), escalated: null, resolvedAt: null };
    log('block', `t:${tid}`, `Flagged a blocker on ${t.title}: ${text}`);
    notify([t.owner, dept(t.dept).head], `${t.title} is blocked.`, `t:${tid}`); return done();
  },
  escalate(tid, to, note) {
    const t = task(tid); t.blocker.escalated = { to, by: S.me, at: now(), note };
    log('escalate', `t:${tid}`, `Escalated the blocker on ${t.title} to ${user(to).name}${note ? `: ${note}` : '.'}`);
    notify([to, t.owner], `Blocker on ${t.title} escalated to ${first(to)}.`, `t:${tid}`); return done();
  },
  resolve(tid, note) {
    const t = task(tid); t.blocker.resolvedAt = now(); t.blocker.resolution = note; t.status = 'in_progress';
    t.blockedHours += Math.round((now() - t.blocker.raisedAt) / H);
    const hs = S.handoffs.filter((h) => h.task === tid && h.status === 'blocked'); hs.forEach((h) => { h.status = 'awaiting'; });
    log('resolve', `t:${tid}`, `Resolved the blocker on ${t.title}${note ? `: ${note}` : '.'}`);
    notify([t.owner], `Blocker on ${t.title} resolved.`, `t:${tid}`); return done();
  },
  changeDue(key, when, reason) {
    const n = node(key); const field = n.type === 'h' ? 'expected' : 'due'; const prev = n.rec[field]; n.rec[field] = when;
    log('due', key, `Moved the due date of ${nodeName(key)} from ${fmtDate(prev)} to ${fmtDate(when)}${reason ? `: ${reason}` : '.'}`);
    notify([n.rec.owner || n.rec.sender, n.rec.receiver], `Due date changed for ${nodeName(key)}.`, key); return done();
  },
  comment(key, text) {
    S.comments.push({ id: id('c'), target: key, author: S.me, at: now(), text });
    log('comment', key, `Commented on ${nodeName(key)}.`); return done();
  },
  close(tid) {
    const t = task(tid); t.status = 'done'; t.doneAt = now();
    if (t.blocker && !t.blocker.resolvedAt) { t.blocker.resolvedAt = now(); t.blockedHours += Math.round((now() - t.blocker.raisedAt) / H); }
    log('close', `t:${tid}`, `Marked ${t.title} as completed.`);
    const ms = milestone(t.milestone);
    if (ms && !ms.deliveredAt && S.tasks.filter((x) => x.milestone === ms.id).every((x) => x.status === 'done')) {
      ms.deliveredAt = now(); log('milestone', `m:${ms.id}`, `${ms.name} delivered.`);
    }
    notify([t.owner], `${t.title} was closed.`, `t:${tid}`); return done();
  },
  setStatus(tid, status) {
    const t = task(tid); const prev = t.status; t.status = status;
    log('status', `t:${tid}`, `Moved ${t.title} from ${TASK_LABEL[prev]} to ${TASK_LABEL[status]}.`); return done();
  },
  toggleIntegration(iid) {
    const it = S.integrations.find((x) => x.id === iid); it.connected = !it.connected; if (it.connected) it.lastSync = now();
    log('integration', null, `${it.connected ? 'Connected' : 'Disconnected'} the ${it.name} connector.`); return done();
  },
  syncIntegration(iid) {
    const it = S.integrations.find((x) => x.id === iid); it.lastSync = now();
    log('integration', null, `Refreshed the ${it.name} connector.`); return done();
  },
  readAll() { S.notifications.forEach((n) => { if (n.to === S.me) n.read = true; }); return done(); },
  viewAs(uid) { S.me = uid; return done(); }
};

/* ---------- rules ---------- */
export function classify(text) {
  const t = text.toLowerCase();
  if (/wait|contract|depend|approved|from (ai|data|engineering|ux)|redirect/.test(t)) return 'Dependency';
  if (/access|licen|quota|permission|expired|account/.test(t)) return 'Access';
  if (/fail|bug|error|miss|quality|wrong/.test(t)) return 'Quality';
  if (/capacity|leave|bandwidth|busy/.test(t)) return 'Capacity';
  return 'Unclear requirements';
}

export function sourceOf(name) {
  const map = { Gmail: 'gworkspace', 'Google Sheets': 'gworkspace', Calendar: 'gworkspace', Drive: 'gworkspace', Jira: 'jira', Slack: 'slack', GitHub: 'github' };
  return S.integrations.find((i) => i.id === map[name]);
}
export const evidenceFor = (keys) => S.activity.filter((e) => keys.includes(e.target)).sort((a, b) => b.at - a.at);

export const words = (n) => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'][n] || String(n);
const items = (n) => `${words(n).toLowerCase()} ${n === 1 ? 'item' : 'items'}`;
// Deterministic insights. Facts come straight from records. Risks are inferences and are labelled so.
export function insights() {
  const out = [];
  const ownerOf = (k) => { const n = node(k); return n.type === 'h' ? (hStatus(n.rec) === 'submitted' ? n.rec.receiver : n.rec.sender) : n.rec.owner; };
  for (const h of S.handoffs.filter(sees)) {
    const s = hStatus(h); const key = `h:${h.id}`; const ms = milestone(h.milestone);
    const affected = downstream(key).filter((k) => !k.startsWith('m:'));
    const why = ms && !ms.deliveredAt ? `${ms.name} is due ${fmtRel(ms.due)} and ${items(affected.length)} wait on this handoff.` : `${words(affected.length)} ${affected.length === 1 ? 'item waits' : 'items wait'} on it.`;
    if (s === 'submitted' && waitingMs(h) > 2 * D) out.push({ id: `i-${key}`, kind: 'fact', sev: 2, title: `${h.deliverable} has waited ${dur(waitingMs(h))} for review`,
      what: `${first(h.sender)} sent it to ${first(h.receiver)} ${fmtRel(h.submittedAt)}. Nobody has accepted it or asked for changes.`, records: [key], affected, why,
      next: `${first(h.receiver)} checks it against the ${words(h.criteria.length).toLowerCase()} criteria and accepts it or asks for changes.`, owner: h.receiver, action: { type: 'review', key } });
    if (s === 'overdue') out.push({ id: `i-${key}`, kind: 'fact', sev: 3, title: `${h.deliverable} is overdue`,
      what: `${dept(h.from).name} was due to hand it to ${dept(h.to).name} ${fmtRel(h.expected)}. Nothing has arrived.`, records: [key, `t:${h.task}`], affected, why,
      next: roots(key).filter((r) => r !== key).length ? `Clear ${roots(key).filter((r) => r !== key).map(nodeName).join(' and ')} first.` : `${first(h.sender)} sends it or agrees a new date with ${first(h.receiver)}.`,
      owner: h.sender, action: { type: 'request_update', key, to: h.sender } });
    if (s === 'blocked') out.push({ id: `i-${key}`, kind: 'fact', sev: 3, title: `${h.deliverable} cannot be handed over`,
      what: task(h.task)?.blocker?.text || 'The work behind it is blocked.', records: [key, `t:${h.task}`], affected, why,
      next: `${first(task(h.task).owner)} needs an answer today or ${first(dept(h.from).head)} escalates it.`, owner: task(h.task).owner, action: { type: 'escalate', key: `t:${h.task}` } });
    if (s === 'changes') out.push({ id: `i-${key}`, kind: 'fact', sev: 2, title: `${first(h.changes.by)} sent back ${h.deliverable}`,
      what: h.changes.reason, records: [key], affected, why,
      next: `${first(h.sender)} makes the change and sends it again.`, owner: h.sender, action: { type: 'request_update', key, to: h.sender } });
  }
  for (const t of S.tasks.filter((x) => x.status === 'blocked' && x.blocker && !x.blocker.resolvedAt && sees(x))) {
    if (S.handoffs.some((h) => h.task === t.id && hStatus(h) === 'blocked')) continue;
    const key = `t:${t.id}`; const affected = downstream(key).filter((k) => !k.startsWith('m:'));
    const r = roots(key).filter((x) => x !== key);
    out.push({ id: `i-${key}`, kind: 'fact', sev: 2, title: `${t.title} is blocked`, what: t.blocker.text,
      records: [key, ...r], affected, why: milestone(t.milestone) ? `It feeds ${milestone(t.milestone).name}${affected.length ? ` and ${items(affected.length)} wait on it` : ''}.` : `${words(affected.length)} items wait on it.`,
      next: r.length ? `The cause sits upstream in ${r.map(nodeName).join(' and ')}. Fix that first.` : `${first(t.owner)} resolves it or ${first(dept(t.dept).head)} escalates it.`,
      owner: r.length ? ownerOf(r[0]) : t.owner, action: { type: t.blocker.escalated ? 'resolve' : 'escalate', key } });
  }
  for (const t of S.tasks.filter((x) => x.status !== 'blocked' && overdue(x) && sees(x))) {
    const key = `t:${t.id}`; const affected = downstream(key).filter((k) => !k.startsWith('m:'));
    out.push({ id: `i-${key}`, kind: 'fact', sev: 1, title: `${t.title} is past its date`, what: `It was due ${fmtRel(t.due)} and is still ${TASK_LABEL[t.status].toLowerCase()}.`,
      records: [key], affected, why: affected.length ? `${words(affected.length)} ${affected.length === 1 ? 'item' : 'items'} cannot finish without it.` : 'It is part of an active milestone.',
      next: `${first(t.owner)} gives a new date or you move it.`, owner: t.owner, action: { type: 'request_update', key, to: t.owner } });
  }
  for (const m of S.milestones.filter((x) => mStatus(x) === 'at_risk' && sees(project(x.project)))) {
    const r = mReasons(m); const key = `m:${m.id}`; const outcome = S.outcomes.find((o) => o.milestone === m.id);
    out.push({ id: `i-${key}`, kind: 'risk', sev: 3, title: `${m.name} may slip`, what: `It is due ${fmtRel(m.due)} with ${words(r.length).toLowerCase()} open ${r.length === 1 ? 'problem' : 'problems'} in the work before it.`,
      basis: r.map((k) => `${nodeName(k)} is ${({ blocked: 'blocked', overdue: 'overdue', changes: 'back for changes', waiting: 'waiting for review' })[problem(k)]}`),
      records: r, affected: [key], why: outcome ? `${outcome.title}. Financial impact is not quantified.` : 'Financial impact is not quantified.',
      next: `Start with ${r.map(nodeName).join(' and then ')}.`, owner: project(m.project).owner, action: { type: 'open', key: `p:${m.project}` } });
  }
  return out.sort((a, b) => b.sev - a.sev);
}

/* ---------- metrics ---------- */
export function metrics() {
  const delivered = S.milestones.filter((m) => m.deliveredAt);
  const onTime = delivered.filter((m) => m.deliveredAt <= m.due);
  const open = S.handoffs.filter((h) => hStatus(h) !== 'accepted');
  const resolved = S.tasks.filter((t) => t.blocker?.resolvedAt);
  return {
    delivered: delivered.length, onTime: onTime.length,
    overdueMilestones: S.milestones.filter((m) => mStatus(m) === 'overdue').length,
    atRisk: S.milestones.filter((m) => mStatus(m) === 'at_risk').length,
    avgWait: open.length ? open.reduce((a, h) => a + waitingMs(h), 0) / open.length : 0,
    openHandoffs: open.length,
    avgResolve: resolved.length ? resolved.reduce((a, t) => a + (t.blocker.resolvedAt - t.blocker.raisedAt), 0) / resolved.length : null,
    resolvedCount: resolved.length,
    delayed: S.tasks.filter(delayedByDependency),
    hoursLost: S.tasks.reduce((a, t) => a + (t.blockedHours || 0), 0),
    hoursTasks: S.tasks.filter((t) => t.blockedHours > 0),
    openBlockers: S.tasks.filter((t) => t.blocker && !t.blocker.resolvedAt)
  };
}

/* ---------- search ---------- */
export function search(q, type = 'all', dep = 'all') {
  const s = q.trim().toLowerCase(); if (!s) return [];
  const hit = (...xs) => xs.some((x) => (x || '').toLowerCase().includes(s));
  const r = [];
  if (type === 'all' || type === 'project') S.projects.filter((p) => hit(p.name, p.summary) && (dep === 'all' || p.depts.includes(dep))).forEach((p) => r.push({ type: 'Project', key: `p:${p.id}`, title: p.name, sub: p.summary }));
  if (type === 'all' || type === 'person') S.users.filter((u) => hit(u.name, u.title, dept(u.dept)?.name) && (dep === 'all' || u.dept === dep)).forEach((u) => r.push({ type: 'Person', uid: u.id, title: u.name, sub: `${u.title}${u.dept ? ` · ${dept(u.dept).name}` : ''}` }));
  if (type === 'all' || type === 'task') S.tasks.filter((t) => hit(t.title, t.blocker?.text, user(t.owner)?.name) && (dep === 'all' || t.dept === dep)).forEach((t) => r.push({ type: 'Task', key: `t:${t.id}`, title: t.title, sub: `${TASK_LABEL[t.status]} · ${user(t.owner).name} · ${dept(t.dept).name}` }));
  if (type === 'all' || type === 'handoff') S.handoffs.filter((h) => hit(h.deliverable, dept(h.from).name, dept(h.to).name, h.changes?.reason) && (dep === 'all' || h.from === dep || h.to === dep)).forEach((h) => r.push({ type: 'Handoff', key: `h:${h.id}`, title: h.deliverable, sub: `${dept(h.from).name} to ${dept(h.to).name} · ${HANDOFF_LABEL[hStatus(h)]}` }));
  return r;
}

/* ---------- formatting ---------- */
export function fmtDate(ts) { return new Date(ts).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
export function fmtTime(ts) { return new Date(ts).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
export function fmtWhen(ts) {
  const d0 = new Date(); d0.setHours(0, 0, 0, 0); const diff = Math.floor((ts - d0.getTime()) / D);
  const day = diff === 0 ? 'Today' : diff === -1 ? 'Yesterday' : diff === 1 ? 'Tomorrow' : fmtDate(ts);
  return `${day} · ${fmtTime(ts)}`;
}
export function fmtRel(ts) {
  const d0 = new Date(); d0.setHours(0, 0, 0, 0); const diff = Math.floor((ts - d0.getTime()) / D);
  if (diff === 0) return 'today'; if (diff === -1) return 'yesterday'; if (diff === 1) return 'tomorrow';
  return diff < 0 ? `${-diff} days ago` : `in ${diff} days`;
}
export function dur(ms) {
  if (ms == null) return 'None recorded';
  const h = Math.round(ms / H); if (h < 1) return 'under an hour';
  if (h < 48) return `${h} ${h === 1 ? 'hour' : 'hours'}`;
  const d = Math.round(h / 24); return `${d} days`;
}

/* ---------- priority feed ---------- */
export const snap = () => JSON.stringify(S);
export function restore(json) { S = JSON.parse(json); save(); }
export function isSnoozed(rec) {
  const z = rec.snooze; if (!z) return false;
  if (z.mode === 'change') return !S.activity.some((e) => e.target === z.key && e.at > z.at && e.kind !== 'snooze');
  return now() < z.until;
}
const dayDiff = (ts) => { const d0 = new Date(); d0.setHours(0, 0, 0, 0); return Math.floor((ts - d0.getTime()) / D); };
export function actor(h) { const s = hStatus(h); return s === 'submitted' ? h.receiver : h.sender; }
export function feedItem(key) {
  const n = node(key); const r = n.rec; const reasons = []; let score = 0;
  const add = (pts, why) => { score += pts; reasons.push(why); };
  const isH = n.type === 'h'; const due = isH ? r.expected : r.due; const dd = dayDiff(due);
  const status = isH ? hStatus(r) : r.status;
  if (due < now()) add(3, 'Overdue'); else if (dd === 0) add(3, 'Due today'); else if (dd === 1) add(2, 'Due tomorrow'); else if (dd <= 7) add(1, 'Due this week');
  if (status === 'blocked') add(2, 'Blocked');
  const held = downstream(key).filter((k) => k[0] !== 'm' && !(node(k).type === 't' && node(k).rec.status === 'done'));
  if (held.length) add(Math.min(held.length, 3), `${held.length} ${held.length === 1 ? 'item depends' : 'items depend'} on it`);
  const ms = milestone(r.milestone); if (ms && mStatus(ms) === 'at_risk') add(2, `${ms.name} at risk`);
  if (isH && status === 'submitted' && waitingMs(r) > 2 * D) add(1, `Waiting ${dur(waitingMs(r))} for review`);
  if (isH && status === 'changes') add(1, 'Changes requested');
  if (!isH && r.priority === 'high') add(1, 'High priority');
  if (!isH && delayedByDependency(r)) add(1, 'Waiting on another team');
  const level = score >= 8 ? 'high' : score >= 5 ? 'medium' : 'low';
  return { key, type: n.type, rec: r, title: isH ? r.deliverable : r.title, owner: isH ? actor(r) : r.owner, dept: isH ? r.to : r.dept, due, status, score, level, reasons, held, snoozed: isSnoozed(r) };
}
export function feed({ includeSnoozed = false } = {}) {
  const keys = [...S.tasks.filter((t) => t.status !== 'done' && sees(t)).map((t) => `t:${t.id}`), ...S.handoffs.filter((h) => hStatus(h) !== 'accepted' && sees(h) && !(['awaiting', 'overdue', 'blocked'].includes(hStatus(h)) && task(h.task) && task(h.task).status !== 'done')).map((h) => `h:${h.id}`)];
  // A handoff that has not been submitted is represented by its source task, so it is not listed twice.
  return keys.map(feedItem).filter((f) => includeSnoozed || !f.snoozed).sort((a, b) => b.score - a.score || a.due - b.due);
}
export function blockedPeople() {
  const out = new Map();
  for (const t of S.tasks.filter((x) => x.status !== 'done' && sees(x))) {
    const key = `t:${t.id}`; const blocked = t.status === 'blocked' && t.blocker && !t.blocker.resolvedAt; const held = delayedByDependency(t);
    if (!blocked && !held) continue;
    const rt = roots(key).filter((k) => k !== key); const on = rt.length ? rt.map((k) => { const n = node(k); return n.type === 'h' ? actor(n.rec) : n.rec.owner; }) : [];
    const since = blocked ? t.blocker.raisedAt : Math.min(...rt.map((k) => { const n = node(k); return n.type === 'h' ? (n.rec.submittedAt || n.rec.expected) : n.rec.blocker?.raisedAt || n.rec.due; }));
    const waitOn = blocked && t.blocker.on ? [t.blocker.on] : on;
    if (!blocked && !waitOn.filter((u) => u !== t.owner).length) continue;
    const prev = out.get(t.owner);
    if (!prev || (blocked && !prev.blocked)) out.set(t.owner, { uid: t.owner, task: t, key, blocked, on: [...new Set(waitOn)].filter((u) => u !== t.owner), roots: rt, since, reason: blocked ? t.blocker.text : `Waiting on ${rt.map(nodeName).join(' and ')}` });
  }
  return [...out.values()].sort((a, b) => (b.blocked - a.blocked) || (a.since - b.since));
}
export function workload() {
  return S.users.filter((u) => u.dept && visibleDepts().includes(u.dept)).map((u) => {
    const ts = S.tasks.filter((t) => t.owner === u.id && t.status !== 'done');
    return { uid: u.id, open: ts.length, blocked: ts.filter((t) => t.status === 'blocked').length, atRisk: ts.filter((t) => t.status !== 'blocked' && (overdue(t) || delayedByDependency(t))).length };
  }).filter((w) => w.open);
}
export const todayStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
act.snooze = (key, mode) => {
  const n = node(key); const d = new Date();
  const until = mode === 'later' ? now() + 3 * H : mode === 'tomorrow' ? (d.setDate(d.getDate() + 1), d.setHours(9, 0, 0, 0), d.getTime()) : null;
  n.rec.snooze = { mode, until, at: now(), key };
  const label = { later: 'for three hours', tomorrow: 'until 9:00 AM tomorrow', change: 'until there is a new update' }[mode];
  log('snooze', key, `Deferred ${nodeName(key)} ${label}.`); return done();
};
act.unsnooze = (key) => { const n = node(key); n.rec.snooze = null; log('snooze', key, `Restored ${nodeName(key)} to the priority feed.`); return done(); };
act.assignHandoff = (hid, uid) => {
  const h = handoff(hid); const field = hStatus(h) === 'submitted' ? 'receiver' : 'sender'; const prev = h[field]; h[field] = uid;
  log('reassign', `h:${hid}`, `Made ${user(uid).name} responsible for ${h.deliverable}${prev ? ` instead of ${user(prev).name}` : ''}.`);
  notify([uid, prev], `${first(S.me)} made ${first(uid)} responsible for ${h.deliverable}.`, `h:${hid}`); return done();
};
act.message = (uid, key, text) => { log('message', key, `Sent ${user(uid).name} a Slack message from WorkRadar: “${text}”`); notify([uid], `${first(S.me)} sent you a message about ${nodeName(key)}.`, key); return done(); };
act.toggleMy = (id) => { const t = S.myTasks.find((x) => x.id === id); t.done = !t.done; return done(); };

// AI layer. The rules engine always runs. The AI assistant, when available, writes the summary
// and reads the written blocker updates. Its output is checked against the records before it is shown.

export function aiAvailable() { return !!(window.claude && window.claude.use); }

async function sample(prompt) {
  if (!aiAvailable()) throw new Error('No AI model is connected');
  const s = await Promise.race([window.claude.use('sample'), new Promise((r) => setTimeout(() => r(null), 9000))]);
  if (!s) throw new Error('The AI model did not respond');
  return s.json(prompt, { modelTier: 'quick' });
}

export function briefPrompt(facts) {
  return `You write the daily delivery brief for ${facts.manager}, who manages digital marketing delivery at ${facts.company}.
Use only the records below. Do not add people, dates, numbers, conversations or money that are not in them.

RECORDS
${JSON.stringify(facts.insights, null, 1)}

Return JSON: {"summary": "three short sentences in plain English", "order": ["insight id", ...], "cites": ["record name", ...]}
- Sentence one: the single most important problem and the original blocker behind it.
- Sentence two: what it puts at risk.
- Sentence three: the one decision needed today and who should make it.
- "order" ranks every insight id by what to act on first.
- "cites" lists every record name you mention, copied exactly.
No comma before "and" or "or". No marketing language.`;
}

export function classifyPrompt(items) {
  return `Classify each blocker update into one category: Dependency, Access, Quality, Capacity or Unclear requirements.
Return JSON: {"results": [{"id": "...", "category": "...", "reason": "under 12 words"}]}.
UPDATES
${JSON.stringify(items, null, 1)}`;
}

export function checkBrief(out, facts) {
  if (!out || typeof out.summary !== 'string') throw new Error('The model returned no summary');
  const names = new Set(facts.names);
  const bad = (out.cites || []).filter((c) => !names.has(c));
  if (bad.length) throw new Error(`The model cited records that do not exist: ${bad.join(', ')}`);
  const nums = (out.summary.match(/\d+/g) || []).filter((n) => !facts.numbers.includes(n));
  if (nums.length) throw new Error(`The model used numbers that are not in the records: ${nums.join(', ')}`);
  const ids = new Set(facts.insights.map((i) => i.id));
  return { summary: out.summary, order: (out.order || []).filter((x) => ids.has(x)), cites: out.cites || [] };
}

export async function writeBrief(facts) { return checkBrief(await sample(briefPrompt(facts)), facts); }

export async function classifyBlockers(items) {
  const out = await sample(classifyPrompt(items));
  const ok = ['Dependency', 'Access', 'Quality', 'Capacity', 'Unclear requirements'];
  return (out.results || []).filter((r) => ok.includes(r.category));
}

export async function askRecords(question, facts) {
  const prompt = `A manager at ${facts.company} asks: "${question}"
Answer in two or three short sentences using only these records. If the records do not answer it, say so.
INSIGHTS ${JSON.stringify(facts.insights)}
WORK ITEMS ${JSON.stringify(facts.records)}
BLOCKED PEOPLE ${JSON.stringify(facts.blocked)}
Return JSON: {"answer": "...", "cites": ["exact work item or insight record names you relied on"]}. No comma before "and" or "or".`;
  const out = await sample(prompt);
  if (!out || typeof out.answer !== 'string') throw new Error('The model returned no answer');
  const names = new Set([...facts.names, ...facts.records.map((r) => r.name)]);
  const bad = (out.cites || []).filter((c) => !names.has(c));
  if (bad.length) throw new Error(`The model cited records that do not exist: ${bad.join(', ')}`);
  return { answer: out.answer, cites: out.cites || [] };
}

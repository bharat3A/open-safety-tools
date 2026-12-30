import { disproportionality } from './pv-signal.js';
import { parse } from './imdrf-codes.js';
import { score } from './ae-model.js';
import './pv-chat-widget.js';

const $ = (s) => document.querySelector(s);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const num = (v, d = 2) => v === null ? 'n/a' : v === Infinity ? '∞' : v.toLocaleString('en-US', { maximumFractionDigits: d });

// Tabs
const tabs = [...document.querySelectorAll('[role=tab]')];
const pick = (tab) => tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; });
tabs.forEach((t, i) => {
  t.onclick = () => pick(t);
  t.onkeydown = (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { const n = tabs[(i + s + tabs.length) % tabs.length]; pick(n); n.focus(); } };
});

// Example buttons fill the form and run it
document.querySelectorAll('.try button').forEach((b) => b.onclick = () => {
  const f = $('#' + b.dataset.form), fields = f.querySelectorAll('input,textarea');
  b.dataset.v.split('|').forEach((v, i) => { fields[i].value = v; });
  f.requestSubmit();
});

// Signals
const API = 'https://api.fda.gov/drug/event.json';
async function fda(params) {
  const r = await fetch(`${API}?${new URLSearchParams(params)}`);
  if (r.status === 404) return null; // openFDA answers 404 when nothing matches
  if (r.status === 429) throw new Error('openFDA is limiting requests. Please wait a minute and try again.');
  if (!r.ok) throw new Error('openFDA could not answer this search. Please check the spelling and try again.');
  return r.json();
}
const total = async (search) => (await fda(search ? { search, limit: 1 } : { limit: 1 }))?.meta.results.total ?? 0;
const clean = (s) => s.replace(/["\\]/g, ' ').trim();
let chart;
$('#sig').onsubmit = async (e) => {
  e.preventDefault();
  const f = new FormData(e.target), out = $('#sigout'), btn = e.target.querySelector('button');
  const drug = clean(f.get('drug')), event = clean(f.get('event'));
  if (!drug || !event) return;
  btn.setAttribute('aria-busy', 'true'); btn.disabled = true; $('#chartbox').hidden = true; out.replaceChildren();
  try {
    const D = `patient.drug.medicinalproduct:"${drug}"`, E = `patient.reaction.reactionmeddrapt:"${event}"`;
    const [n, nd, ne, a, top] = await Promise.all([total(), total(D), total(E), total(`${D} AND ${E}`),
      fda({ search: D, count: 'patient.reaction.reactionmeddrapt.exact', limit: 10 })]);
    if (!nd) throw new Error(`No reports found for "${drug}".`);
    if (!ne) throw new Error(`No reports found for "${event}". Try the exact MedDRA term.`);
    const r = disproportionality({ a, b: nd - a, c: ne - a, d: n - nd - ne + a });
    const dl = el('dl', null, 'stats');
    for (const [k, v] of [['Reports with both', num(a, 0)], ['Expected', num(r.expected, 1)], ['PRR', num(r.prr)], ['PRR 95% CI', r.prrCI ? r.prrCI.map((x) => num(x)).join(' to ') : 'n/a'], ['ROR', num(r.ror)], ['IC025', num(r.ic025)]]) {
      const d = el('div'); d.append(el('dt', k), el('dd', v)); dl.append(d);
    }
    out.append(el('p', r.meetsEvansCriteria
      ? `${drug} and ${event} meet the Evans screening criteria. A safety expert should review the pair.`
      : `${drug} and ${event} do not meet the Evans screening criteria.`, r.meetsEvansCriteria ? 'warn' : ''), dl);
    if (top) {
      $('#chartbox').hidden = false; chart?.destroy();
      chart = new Chart($('#chart'), { type: 'bar',
        data: { labels: top.results.map((x) => x.term.toLowerCase()), datasets: [{ data: top.results.map((x) => x.count), backgroundColor: '#ed193f' }] },
        options: { indexAxis: 'y', maintainAspectRatio: false, animation: false, plugins: { legend: { display: false }, title: { display: true, text: `Most reported reactions for ${drug} (reports)` } } } });
    }
  } catch (err) {
    out.append(el('p', err instanceof TypeError ? 'Could not reach openFDA. Please check your connection.' : err.message, 'warn'));
  } finally { btn.removeAttribute('aria-busy'); btn.disabled = false; }
};

// IMDRF
$('#imd').onsubmit = (e) => {
  e.preventDefault();
  const t = el('table'), h = el('tr'); ['Code', 'Annex', 'Level', 'Parent'].forEach((x) => h.append(el('th', x))); t.append(h);
  for (const c of new FormData(e.target).get('codes').split(/[\s,;]+/).filter(Boolean).slice(0, 500)) {
    const p = parse(c), row = el('tr');
    (p ? [p.code, `${p.annex}: ${p.annexTitle}`, p.level, p.parent ?? 'none'] : [c, 'Not a valid format', '', '']).forEach((x) => row.append(el('td', x)));
    t.append(row);
  }
  const wrap = el('div', null, 'overflow-auto'); wrap.append(t); $('#imdout').replaceChildren(wrap);
};

// Triage
let model;
$('#ae').onsubmit = async (e) => {
  e.preventDefault();
  try {
    model ??= await (await fetch('ae-model.json')).json();
    const s = score(new FormData(e.target).get('text'), model);
    $('#aeout').replaceChildren(el('p', `${s >= model.threshold ? 'Looks like an adverse event' : 'Does not look like an adverse event'} (score ${s.toFixed(2)} out of 1). A person should confirm.`, 'warn'));
  } catch { $('#aeout').replaceChildren(el('p', 'The model could not be loaded. Please reload the page.', 'warn')); }
};

$('pv-chat').faq = [
  { q: 'what is a signal', a: 'A signal is a possible link between a product and an event that needs expert review. The Signals tab compares how often a pair is reported with what you would expect.' },
  { q: 'what is prr', a: 'PRR compares the share of a drug\'s reports that mention an event with the same share for all other drugs. A PRR of 2 means twice the share.' },
  { q: 'imdrf codes', a: 'IMDRF codes describe medical device problems. Paste them into the IMDRF codes tab to check their format.' },
  { q: 'triage model', a: 'It is a tiny demo model that scores whether text describes an adverse event. It misses many events, so a person must always review.' },
  { q: 'signal management product', a: 'Signal Management brings safety data together and automates the signal workflow. See 3analytics.com/signals.' },
  { q: 'biomed literature', a: 'BioMed Literature monitors literature and helps extract Individual Case Safety Reports. See 3analytics.com/bio-med-literature.' },
  { q: 'regintel luna', a: 'RegIntel tracks regulatory updates, and Luna is its AI assistant. See 3analytics.com/regintel.' },
  { q: '3analytics products', a: 'The products are Signal Management, BioMed Literature, IMDRF Coding and RegIntel. The Products section on this page links to each one.' },
  { q: 'contact 3analytics', a: 'Please visit 3analytics.com to reach the team.' },
];

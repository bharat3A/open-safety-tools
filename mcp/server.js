#!/usr/bin/env node
/** MCP server (stdio) that gives AI assistants the 3Analytics open safety tools. No dependencies. */
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { disproportionality } from '../npm/pv-signal/index.js';
import { parse } from '../npm/imdrf-codes/index.js';
import { score } from '../web/ae-model.js';

const model = JSON.parse(readFileSync(new URL('../model/model.json', import.meta.url), 'utf8'));
const API = 'https://api.fda.gov/drug/event.json';

async function total(search) {
  const r = await fetch(`${API}?${new URLSearchParams({ limit: 1, ...(search && { search }) })}`, { signal: AbortSignal.timeout(20000) });
  if (r.status === 404) return 0; // openFDA answers 404 when nothing matches
  if (!r.ok) throw new Error(`openFDA returned HTTP ${r.status}`);
  return (await r.json()).meta.results.total;
}
const text = (v, name, max) => {
  if (typeof v !== 'string' || !v.trim() || v.length > max) throw new Error(`${name} must be text of 1 to ${max} characters`);
  return v.trim();
};
const str = (description) => ({ type: 'string', description });
const schema = (properties) => ({ type: 'object', properties, required: Object.keys(properties) });

const tools = {
  check_drug_signal: {
    description: 'Compare how often a drug and a reaction are reported together in FDA adverse event reports (live openFDA data). Returns PRR, ROR and IC. A statistical signal does not show that the drug caused the event.',
    inputSchema: schema({ drug: str('Drug name, for example metformin'), reaction: str('MedDRA term, for example lactic acidosis') }),
    async run({ drug, reaction }) {
      const clean = (s) => s.replace(/["\\]/g, ' ');
      const D = `patient.drug.medicinalproduct:"${clean(text(drug, 'drug', 80))}"`;
      const E = `patient.reaction.reactionmeddrapt:"${clean(text(reaction, 'reaction', 80))}"`;
      const [n, nd, ne, a] = await Promise.all([total(), total(D), total(E), total(`${D} AND ${E}`)]);
      if (!nd || !ne) throw new Error(`No reports found for "${nd ? reaction : drug}"`);
      return { drug, reaction, reportsWithBoth: a, ...disproportionality({ a, b: nd - a, c: ne - a, d: n - nd - ne + a }), source: 'openFDA', note: 'Needs review by a qualified safety professional.' };
    },
  },
  check_imdrf_code: {
    description: 'Check the format of an IMDRF medical device code (Annexes A to G) and return its annex, level and parent. Does not confirm that the code is in the current IMDRF release.',
    inputSchema: schema({ code: str('IMDRF code, for example A0101') }),
    run: ({ code }) => parse(text(code, 'code', 20)) ?? { code, valid: false },
  },
  score_adverse_event_text: {
    description: 'Score whether an English sentence describes an adverse event, with a tiny demo model. It misses many events (recall 0.55 in a small test), so never use it to decide what gets reported.',
    inputSchema: schema({ text: str('One sentence of English text') }),
    run: ({ text: t }) => { const s = score(text(t, 'text', 5000), model); return { score: +s.toFixed(3), looksLikeAdverseEvent: s >= model.threshold, needsHumanReview: true }; },
  },
};

async function handle({ method, params = {} }) {
  if (method === 'initialize') return { protocolVersion: params.protocolVersion ?? '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: '3analytics-safety-tools', version: '0.1.0' } };
  if (method === 'ping') return {};
  if (method === 'tools/list') return { tools: Object.entries(tools).map(([name, { description, inputSchema }]) => ({ name, description, inputSchema, annotations: { readOnlyHint: true } })) };
  if (method === 'tools/call') {
    if (!Object.hasOwn(tools, params.name)) throw Object.assign(new Error(`Unknown tool: ${params.name}`), { code: -32602 });
    try { return { content: [{ type: 'text', text: JSON.stringify(await tools[params.name].run(params.arguments ?? {}), null, 2) }] }; }
    catch (e) { return { content: [{ type: 'text', text: e.message }], isError: true }; }
  }
  throw Object.assign(new Error(`Unknown method: ${method}`), { code: -32601 });
}

const send = (m) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...m }) + '\n');
createInterface({ input: process.stdin }).on('line', async (line) => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); } catch { return send({ id: null, error: { code: -32700, message: 'Parse error' } }); }
  if (msg?.id === undefined || !msg.method) return; // notifications and responses need no answer
  try { send({ id: msg.id, result: await handle(msg) }); }
  catch (e) { send({ id: msg.id, error: { code: e.code ?? -32603, message: e.message } }); }
});

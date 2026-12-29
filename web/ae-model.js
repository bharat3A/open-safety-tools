/** Same scoring as the Python package 3analytics-ae-triage. */
export function tokenize(text) {
  const w = text.toLowerCase().match(/[a-z']+/g) ?? [];
  return new Set([...w, ...w.slice(1).map((x, i) => `${w[i]} ${x}`)]);
}
export function score(text, model) {
  let z = model.bias;
  for (const t of tokenize(text)) if (Object.hasOwn(model.weights, t)) z += model.weights[t];
  return 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, z))));
}

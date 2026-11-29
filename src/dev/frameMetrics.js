export function summarizeFrames(samples) {
  const valid = samples.filter(ms => Number.isFinite(ms) && ms > 0);
  if (!valid.length) return { fps: 0, meanMs: 0, p95Ms: 0, maxMs: 0, frames: 0 };
  const sorted = [...valid].sort((a,b) => a-b);
  const meanMs = valid.reduce((a,b) => a+b,0) / valid.length;
  return { fps: 1000 / meanMs, meanMs, p95Ms: sorted[Math.ceil(sorted.length * .95)-1], maxMs: sorted.at(-1), frames: valid.length };
}

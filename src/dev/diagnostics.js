const events = [];
let latest = null;
export function recordDiagnostic(type, details) {
  events.push({ type, at: new Date().toISOString(), ...details });
  if (events.length > 200) events.shift();
}
export function publishFrameMetrics(metrics) { latest = metrics; }
export function installDiagnostics() {
  const api = {
    snapshot: () => ({ latest, events: events.slice() }),
    reset: () => { events.length = 0; latest = null; },
  };
  globalThis.miniGolfDiagnostics = api;
  return () => { if (globalThis.miniGolfDiagnostics === api) delete globalThis.miniGolfDiagnostics; };
}

// Simulation-owned swing state. No React, rendering or physics dependencies.
export const SWING_TIMING = Object.freeze({ strike: 0.085, impact: 0.08, return: 0.16 });
const clamp01 = (value) => Math.max(0, Math.min(1, value));
export const backswingOffset = (power) => clamp01(power * 4) * 0.65;

export function createShotTimeline() {
  return { phase: 'idle', elapsed: 0, shot: null, position: null, startOffset: 0, chargeOffset: 0 };
}

export function resetShotTimeline(timeline) {
  Object.assign(timeline, createShotTimeline());
}

// Returns the shot exactly once, when the simulation reaches impact.
export function advanceShotTimeline(timeline, state, position, dt) {
  if (state.completed || state.gameComplete) {
    resetShotTimeline(timeline);
    return null;
  }
  if (timeline.phase === 'strike' && state.shotRequest?.id !== timeline.shot.id) {
    resetShotTimeline(timeline);
  }
  if (timeline.phase === 'idle') {
    if (!state.shotRequest) {
      timeline.chargeOffset = state.charging ? backswingOffset(state.power) : 0;
      return null;
    }
    timeline.shot = { ...state.shotRequest };
    timeline.position = { x: position.x, y: position.y, z: position.z };
    timeline.startOffset = timeline.chargeOffset;
    timeline.phase = 'strike';
    timeline.elapsed = 0;
  }
  timeline.elapsed += dt;
  if (timeline.elapsed + 1e-9 < SWING_TIMING[timeline.phase]) return null;
  timeline.elapsed = 0;
  if (timeline.phase === 'strike') {
    timeline.phase = 'impact';
    return timeline.shot;
  }
  if (timeline.phase === 'impact') timeline.phase = 'return';
  else resetShotTimeline(timeline);
  return null;
}

export function getSwingOffset(timeline, impactOffset, charging, power) {
  const { phase, elapsed, startOffset } = timeline;
  if (phase === 'idle') return charging ? backswingOffset(power) : 0;
  if (phase === 'impact') return impactOffset;
  const t = clamp01(elapsed / SWING_TIMING[phase]);
  if (phase === 'strike') return startOffset + (impactOffset - startOffset) * t * t;
  return impactOffset * (1 - t * t * (3 - 2 * t));
}

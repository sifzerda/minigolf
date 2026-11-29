// Shared appearance. Course geometry and surface materials are independent.
export const DEFAULT_ENVIRONMENT = Object.freeze({
  background: '#87c9e8', ground: '#548a43', fog: '#b5d8bf',
  fogNear: 25, fogFar: 90, flagColor: '#ff4545',
  lighting: Object.freeze({ ambient: 1.2, intensity: 2.2,
    ambientColor: '#d9ecff', color: '#fff4dc', position: Object.freeze([12, 22, 10]) }),
});

export function resolveEnvironment(appearance = {}) {
  const { lighting = {}, ground, background, fog, flagColor } = appearance ?? {};
  return {
    ...DEFAULT_ENVIRONMENT,
    ...(ground != null && { ground }),
    ...(background != null && { background }),
    ...(fog != null && { fog }),
    ...(flagColor != null && { flagColor }),
    lighting: { ...DEFAULT_ENVIRONMENT.lighting, ...lighting },
  };
}

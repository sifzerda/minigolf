const animatedTypes = new Set([
  "movingBarrier", "movingPlatform", "turnstile", "rotatingGate",
  "conveyorBelt", "windmill", "swingingPendulum",
]);
export const isAnimatedObstacle = (obstacle) => animatedTypes.has(obstacle.type);

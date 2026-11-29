// src/ecs/constants/physics.js

export const BALL_RADIUS = 0.25;

export const PHYSICS = {
gravity: -9.81,
ballGravityScale: 1.25,
restitution: 0.00009,

  stopSpeed: 0.12,
  stopSpin: 0.5,
  settleTime: 0.45,

  groundProbeDistance: 0.12,
  groundNormalMinY: 0.55,

  rolling: {
    slipCorrection: 0.14,
    angularCorrection: 0.2,
    minRollingSpeed: 0.02,
    sleepSpeed: 0.035,
    sleepSpin: 0.12,
  },

  surfaces: {
    grass: {
      resistance: 0.8,
      friction: 0.8,
      rollingGrip: 0.85,
    },

    sand: {
      resistance: 8.0,
      friction: 1.5,
      rollingGrip: 0.98,
    },

    water: {
      hazard: true,
      resistance: 0,
      friction: 0,
      rollingGrip: 0,
    },

    ice: {
      resistance: 0.08,
      friction: 0.05,
      rollingGrip: 0.08,
    },

    concrete: {
      resistance: 0.3,
      friction: 0.65,
      rollingGrip: 0.75,
    },

    rock: {
      resistance: 0.35,
      friction: 0.7,
      rollingGrip: 0.75,
    },

    snow: {
      resistance: 2.2,
      friction: 1.0,
      rollingGrip: 0.9,
    },
  },
};

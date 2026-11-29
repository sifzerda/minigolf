// src/courses/course07.js

import { createCourseShape } from "./courseBuilder.js";
import { terrainBrick, fairwayShape, withGeography } from "./terrainBricks.js";

// ============================================================
// COURSE 07 — ROLLING HILLS
// ============================================================

const GRASS_COLOR = "#328b50";
const WALL_COLOR = "#786b50";

// ============================================================
// S-SHAPED COURSE ROUTE
// ============================================================

const ROUTE = [
  [0, 14],
  [1.8, 11],
  [4.2, 8],
  [4.0, 5],
  [1.5, 2],
  [-2.5, -1],
  [-4.2, -4.5],
  [-3.5, -7.5],
  [-1.2, -11],
  [0, -14],
];

const FAIRWAY_WIDTH = 5.5;

// ============================================================
// HILLS
// ============================================================

// [x, z, radius, height]
//
// Positioned along the bends of the S-shaped route.
// Different radii produce broader and narrower slopes.

const HILL_DEFINITIONS = [
  // First bend
  [1.2, 11.1, 2.4, 0.65],
  [3.7, 8.2, 2.5, 0.95],

  // Right-hand curve
  [3.1, 4.6, 2.4, 0.70],
  [0.8, 1.2, 2.5, 0.80],

  // Left-hand curve
  [-2.6, -1.5, 2.7, 1.05],
  [-4.3, -5.0, 2.8, 0.90],

  // Final bend
  [-2.3, -8.4, 2.4, 0.75],
  [-0.8, -11.3, 2.2, 0.50],
];

// ============================================================
// VALLEYS
// ============================================================

// [x, z, radius, depth]
//
// Valleys sit between hills and across bends,
// creating natural depressions in the fairway.

const VALLEY_DEFINITIONS = [
  // Starting descent
  [0.0, 12.0, 1.8, 0.35],
  [3.2, 9.5, 2.2, 0.45],

  // First main curve
  [4.5, 6.1, 2.4, 0.65],
  [1.1, 2.8, 2.5, 0.60],

  // Middle of the S
  [-1.0, 0.0, 2.4, 0.55],
  [-3.2, -3.5, 2.2, 0.65],

  // Final descent
  [-3.8, -7.2, 2.3, 0.60],
  [-0.2, -10.1, 2.0, 0.45],
];

// ============================================================
// CREATE TERRAIN FEATURES
// ============================================================

const hills = HILL_DEFINITIONS.map(
  ([x, z, radius, height]) =>
    terrainBrick.hill({
      position: [x, z],
      radius,
      height,
      blend: "add",
    })
);

const valleys = VALLEY_DEFINITIONS.map(
  ([x, z, radius, depth]) =>
    terrainBrick.valley({
      position: [x, z],
      radius,
      depth,
      blend: "add",
    })
);

// ============================================================
// START AND CUP
// ============================================================

// Only flatten small areas directly around
// the ball and the cup.
//
// Do not flatten the entire S-shaped fairway,
// as this would remove the hills and valleys.

const LEVEL_AREAS = [
  terrainBrick.fairway({
    points: [
      [0, 13.6],
      [0, 14.2],
    ],
    width: 2.0,
    shoulder: 0.75,
    flatten: 1,
    targetHeight: 0,
  }),

  terrainBrick.fairway({
    points: [
      [0, -13.7],
      [0, -14.3],
    ],
    width: 2.0,
    shoulder: 0.75,
    flatten: 1,
    targetHeight: 0,
  }),
];

// ============================================================
// BASE COURSE
// ============================================================

const baseCourse = {
  id: "course-07",
  number: 7,
  name: "Rolling Hills",
  environment: "garden",
  par: 4,

  // ----------------------------------------------------------
  // START AND HOLE
  // ----------------------------------------------------------

  ballStart: [0, 0.25, 14],

  hole: {
    position: [0, 0, -14],
    radius: 0.43,
  },

  // ----------------------------------------------------------
  // S-SHAPED PLAYABLE FLOOR
  // ----------------------------------------------------------

  ...createCourseShape(
    fairwayShape({
      points: ROUTE,
      width: FAIRWAY_WIDTH,
      curved: true,

      // Less detailed boundary sampling
      // to reduce wall geometry complexity.
      tolerance: 0.08,
      maxSegmentLength: 1.0,

      color: GRASS_COLOR,

      wall: {
        color: WALL_COLOR,
        height: 0.55,
        thickness: 0.25,
        friction: 0.8,
        restitution: 0.3,
      },
    })
  ),

  // ----------------------------------------------------------
  // TERRAIN
  // ----------------------------------------------------------

  terrain: {
    width: 22,
    length: 38,

    // Reduced from 80.
    resolution: 56,

    baseHeight: 0,
    defaultSurface: "grass",
    color: GRASS_COLOR,
  },

  // ----------------------------------------------------------
  // NO PHYSICAL OBSTACLES
  // ----------------------------------------------------------

  obstacles: [],
  surfaces: [],
  ramps: [],
  walls: [],
};

// ============================================================
// APPLY GEOGRAPHY
// ============================================================

const course07 = withGeography(baseCourse, {
  features: [
    ...hills,
    ...valleys,

    // Keep these last so the tee and cup
    // sit on level ground.
    ...LEVEL_AREAS,
  ],
});

export default course07;

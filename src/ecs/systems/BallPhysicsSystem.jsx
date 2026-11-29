// src/ecs/systems/BallPhysicsSystem.jsx

import { useRef } from "react";
import {
  useBeforePhysicsStep,
  useRapier,
} from "@react-three/rapier";

import {
  createBallMotionState,
  updateBallMotion,
} from "./BallMotion";

import useGameStore from "../../store/useGameStore";
import { shootBall } from "./ShotSystem";
import { advanceShotTimeline } from "./ShotTimeline";
import { renderActivity } from "../../utils/renderActivity";
import { useGamePaused } from "../../context/GamePauseContext";

const DT = 1 / 60;

export default function BallPhysicsSystem({
  ballRef,
  settledRef,
  activeSurfaceRef,
  runtime,
  swingRef,
}) {
  const { world } = useRapier();
  const paused = useGamePaused();

  const motion = useRef(createBallMotionState());

  useBeforePhysicsStep(() => {
    if (paused) return;

    const ball = ballRef.current;
    if (!ball) return;

    updateBallMotion(
      world,
      ball,
      motion.current,
      DT,
      runtime
    );

    settledRef.current = motion.current.settled;

    const state = useGameStore.getState();
    const swing = swingRef.current;
    const shot = advanceShotTimeline(swing, state, ball.translation(), DT);
    if (shot) {
      if (shootBall(ball, shot.power, shot.angle, settledRef, shot.jump)) {
        motion.current.settleTimer = 0;
        motion.current.settled = false;
      }
      state.clearShotRequest(shot.id);
    }
    if (swing.phase !== "idle" || state.charging) renderActivity.wake(200);

    if (activeSurfaceRef) {
      activeSurfaceRef.current =
        motion.current.surface;
    }
  });

  return null;
}

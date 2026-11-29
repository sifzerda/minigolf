import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { renderActivity } from "../utils/renderActivity";
import { useGamePaused } from "../context/GamePauseContext";
import { isAnimatedObstacle } from "./obstacles/obstacleTypes";

// Schedule demand frames independently of useFrame; R3F owns rendering.
export default function FrameRateLimit({ fps = 45, idleFps = 10, course }) {
  const invalidate = useThree((state) => state.invalidate);
  const camera = useThree((state) => state.camera);
  const paused = useGamePaused();
  const animated = course?.obstacles?.some(isAnimatedObstacle) ?? false;

  useEffect(() => {
    let frameId;
    let lastFrame = -Infinity;
    let cameraActiveUntil = 0;
    const previousPosition = camera.position.clone();
    const previousRotation = camera.quaternion.clone();

    function tick(now) {
      if (camera.position.distanceToSquared(previousPosition) > 0.000001 ||
          camera.quaternion.angleTo(previousRotation) > 0.0001) {
        cameraActiveUntil = now + 300;
      }
      previousPosition.copy(camera.position);
      previousRotation.copy(camera.quaternion);
      const active = animated || renderActivity.isBallMoving() ||
        now < cameraActiveUntil || now < renderActivity.activeUntil;
      const target = Math.max(1, paused ? idleFps : active ? fps : idleFps);
      const interval = 1000 / target;
      if (now - lastFrame >= interval) {
        // Preserve fractional frame intervals on 60/120 Hz displays.
        lastFrame = Number.isFinite(lastFrame) ? now - ((now - lastFrame) % interval) : now;
        invalidate();
      }
      frameId = requestAnimationFrame(tick);
    }
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [camera, invalidate, paused, animated, fps, idleFps]);
  return null;
}

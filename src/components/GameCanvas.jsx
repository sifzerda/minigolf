import useGraphicsStore from "../store/useGraphicsStore.js";
import { getGraphicsPreset } from "../store/graphicsPresets.js";
import { memo } from "react";
import { Canvas } from "@react-three/fiber";
import PerformanceMonitor from "../dev/PerformanceMonitor.jsx";
import GolfScene from "./GolfScene";
import FrameRateLimit from "../renderers/FrameRateLimit";
import { renderActivity } from "../utils/renderActivity";
import { GamePauseProvider } from "../context/GamePauseContext";

export default memo(function GameCanvas({ course, courseIndex, sessionId, paused, terrainData }) {
  const quality = useGraphicsStore(s => s.quality);
  const graphics = getGraphicsPreset(quality);
  return (
    <Canvas
        frameloop="demand"
        shadows={graphics.shadows}
        dpr={graphics.dpr}
        gl={{
            antialias: false,
            powerPreference: "high-performance",
            alpha: false,
            stencil: false,
            depth: true,
        }}
        camera={{
            position: [0, 5, 15],
            fov: 55,
            near: 0.1,
            far: 100,
        }}
        onPointerDown={() => renderActivity.wake(1000)}
        onPointerMove={() => renderActivity.wake(250)}
        onWheel={() => renderActivity.wake(500)}
    >
        <GamePauseProvider paused={paused}>
            <FrameRateLimit fps={graphics.fps} idleFps={graphics.idleFps} course={course} />
            <GolfScene
                key={`${courseIndex}-${sessionId}`}
                course={course}
                terrainData={terrainData}
                paused={paused}
            />
        </GamePauseProvider>
        {import.meta.env.DEV && <PerformanceMonitor key={`${courseIndex}-${sessionId}`} course={course.id} quality={quality} paused={paused} />}

    </Canvas>
  );
});

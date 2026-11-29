import { memo } from "react";
import { Canvas } from "@react-three/fiber";
import { Stats } from "@react-three/drei";
import GolfScene from "./GolfScene";
import FrameRateLimit from "../renderers/FrameRateLimit";
import { renderActivity } from "../utils/renderActivity";
import { GamePauseProvider } from "../context/GamePauseContext";

export default memo(function GameCanvas({ course, courseIndex, sessionId, paused, terrainData }) {
  return (
    <Canvas
        frameloop="demand"
        shadows="soft"
        dpr={[1, 1.25]}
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
            <FrameRateLimit fps={45} idleFps={10} course={course} />
            <GolfScene
                key={`${courseIndex}-${sessionId}`}
                course={course}
                terrainData={terrainData}
                paused={paused}
            />
        </GamePauseProvider>
        {import.meta.env.DEV && <Stats />}

    </Canvas>
  );
});

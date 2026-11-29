import { useRef, useState } from "react";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import { resetBall } from "../../ecs/systems/ShotSystem";
import useGameStore from "../../store/useGameStore";
import WaterSplash from "../WaterSplash";

export function WaterHazard({ entity, paused = false }) {
  const [splash, setSplash] = useState(null);
  const triggeredRef = useRef(false);

  const size = entity.size ?? [3, 0.5, 3];
  const [width, depth, length] = size;

  const resetPosition =
    entity.respawnPosition ?? [0, 0.5, 0];

  function onEnter(event) {
    if (paused) return;
    const ball = event.other.rigidBody;
    const ballObject = event.other.rigidBodyObject;

    const isGolfBall =
      ballObject?.userData?.isGolfBall ||
      ball?.userData?.isGolfBall;

    if (!ball || !isGolfBall) return;
    if (triggeredRef.current) return;

    const state = useGameStore.getState();

    if (state.completed || state.gameComplete) {
      return;
    }

    triggeredRef.current = true;

    const position = ball.translation();

    setSplash({
      id: Date.now(),
      position: [
        position.x - entity.position[0],
        depth / 2 + 0.02,
        position.z - entity.position[2],
      ],
    });

    // One penalty stroke.
    state.recordStroke();

    // Return the ball to the course start.
    resetBall(
      ball,
      resetPosition,
      null
    );
  }

  function onExit(event) {
    const ball = event.other.rigidBody;
    const ballObject = event.other.rigidBodyObject;

    if (
      ballObject?.userData?.isGolfBall ||
      ball?.userData?.isGolfBall
    ) {
      triggeredRef.current = false;
    }
  }

  return (
    <group position={entity.position}>
      <RigidBody
        type="fixed"
        colliders={false}
      >
        <CuboidCollider
          args={[
            width / 2,
            depth / 2,
            length / 2,
          ]}
          sensor
          onIntersectionEnter={onEnter}
          onIntersectionExit={onExit}
        />
      </RigidBody>

      <mesh>
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={entity.color ?? "#1479a8"}
          transparent
          opacity={0.45}
          roughness={0.15}
          metalness={0.1}
          depthWrite={false}
        />
      </mesh>

      {splash && (
        <WaterSplash
          key={splash.id}
          position={splash.position}
          onComplete={() => setSplash(null)}
        />
      )}
    </group>
  );
}


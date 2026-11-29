// Visual-only golf club. Shot timing and impulses belong to BallPhysicsSystem.
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import useSettingsStore, { CLUB_COLORS } from "../store/useSettingsStore";
import useGameStore from "../store/useGameStore";
import { getShotDirection } from "../ecs/systems/ShotSystem";
import { getSwingOffset } from "../ecs/systems/ShotTimeline";
import { BALL_RADIUS } from "../ecs/constants/physics";
import { useGamePaused } from "../context/GamePauseContext";

const REST_DISTANCE = BALL_RADIUS + 0.16;
const CLUB_SCALE = 3;
const CLUB_OPACITY = 0.6;
const HEAD_WIDTH = 0.64;
const HEAD_HEIGHT = 0.16;
const HEAD_DEPTH = 0.20;
const HEAD_OFFSET_X = 0.10;
const IMPACT_OFFSET = REST_DISTANCE - BALL_RADIUS - (HEAD_DEPTH * CLUB_SCALE) / 2;

export default function GolfClub({ ballRef, settledRef, swingRef }) {
  const root = useRef(null);
  const motion = useRef(null);
  const paused = useGamePaused();
  const visibleColor = useSettingsStore((state) => state.clubColor);
  const color = CLUB_COLORS[visibleColor] ?? CLUB_COLORS.blue;

  useFrame(() => {
    if (paused) return;
    const ball = ballRef.current;
    const group = root.current;
    const club = motion.current;
    if (!ball || !group || !club) return;

    const state = useGameStore.getState();
    const swing = swingRef.current;
    const active = swing.phase !== "idle";
    group.visible = (settledRef.current && !state.completed && !state.gameComplete) || active;
    if (!group.visible) return;

    const angle = active ? swing.shot.angle : state.aimAngle;
    const direction = getShotDirection(angle);
    const position = active ? swing.position : ball.translation();
    group.position.set(
      position.x - direction.x * REST_DISTANCE,
      position.y - BALL_RADIUS + 0.12,
      position.z - direction.z * REST_DISTANCE
    );
    group.rotation.y = angle;
    club.position.z = getSwingOffset(swing, IMPACT_OFFSET, state.charging, state.power);
  });

  return (
    <group ref={root} visible={false}>
      <group ref={motion}>
        <group scale={CLUB_SCALE}>
          {/* Putter head */}
          <mesh
            castShadow
            receiveShadow
            position={[HEAD_OFFSET_X, 0, 0]}
          >
            <boxGeometry
              args={[
                HEAD_WIDTH,
                HEAD_HEIGHT,
                HEAD_DEPTH,
              ]}
            />

            <meshStandardMaterial
              color={color}
              roughness={0.55}
              transparent
              opacity={CLUB_OPACITY}
              depthWrite={false}
            />
          </mesh>

          {/* Club neck */}
          <mesh
            castShadow
            position={[0, 0.08, 0.07]}
          >
            <boxGeometry
              args={[0.15, 0.14, 0.22]}
            />

            <meshStandardMaterial
              color={color}
              roughness={0.55}
              transparent
              opacity={CLUB_OPACITY}
              depthWrite={false}
            />
          </mesh>

          {/* Shaft and grip */}
          <group
            position={[0, 0.17, 0.13]}
            rotation={[0.13, 0, 0]}
          >
            {/* Metallic shaft */}
            <mesh
              castShadow
              position={[0, 0.68, 0]}
            >
              <cylinderGeometry
                args={[
                  0.022,
                  0.022,
                  1.36,
                  10,
                ]}
              />

              <meshStandardMaterial
                color="#aab4bc"
                metalness={0.85}
                roughness={0.25}
                transparent
                opacity={CLUB_OPACITY}
                depthWrite={false}
              />
            </mesh>

            {/* Rubber grip */}
            <mesh
              castShadow
              position={[0, 1.22, 0]}
            >
              <cylinderGeometry
                args={[
                  0.057,
                  0.048,
                  0.48,
                  12,
                ]}
              />

              <meshStandardMaterial
                color={color}
                roughness={0.8}
                transparent
                opacity={CLUB_OPACITY}
                depthWrite={false}
              />
            </mesh>

            {/* Grip end cap */}
            <mesh position={[0, 1.45, 0]}>
              <cylinderGeometry
                args={[
                  0.058,
                  0.058,
                  0.025,
                  12,
                ]}
              />

              <meshStandardMaterial
                color="#e6e6e6"
                transparent
                opacity={CLUB_OPACITY}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

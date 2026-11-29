import { useRef } from "react";
import { RigidBody, BallCollider, CuboidCollider, useBeforePhysicsStep, useRapier } from "@react-three/rapier";
import { halfSize } from "./obstacleUtils";

export function MovingBarrier({ entity, paused = false }) {
  const bodyRef = useRef(null);
  const elapsedRef = useRef(0);
  const size = entity.size ?? [2, 0.6, 0.3];
  const distance = entity.distance ?? 2;
  const speed = entity.speed ?? 1;

  useBeforePhysicsStep(() => {
    if (paused) return;
    const body = bodyRef.current;
    if (!body) return;

    elapsedRef.current += 1 / 60;

    const offset = Math.sin(elapsedRef.current * speed) * distance;
    const [x, y, z] = entity.position;

    body.setNextKinematicTranslation({
      x: x + offset,
      y,
      z,
    });
  });

  return (
    <RigidBody
      ref={bodyRef}
      type="kinematicPosition"
      colliders={false}
      position={entity.position}
    >
      <CuboidCollider
        args={halfSize(size)}
        restitution={0.6}
      />

      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={entity.color ?? "#ffcc33"}
        />
      </mesh>
    </RigidBody>
  );
}

export function MovingPlatform({ entity, paused = false }) {
  const bodyRef = useRef(null);
  const elapsedRef = useRef(0);
  const size = entity.size ?? [3, 0.3, 3];
  const axis = ["x", "y", "z"].includes(entity.axis) ? entity.axis : "x";
  const distance = Math.max(0, entity.distance ?? 3);
  const speed = Math.max(0, entity.speed ?? 1);
  const [x, y, z] = entity.position;

  useBeforePhysicsStep(() => {
    if (paused) return;
    const body = bodyRef.current;
    if (!body) return;

    elapsedRef.current += 1 / 60;

    const offset = Math.sin(elapsedRef.current * speed) * distance;

    body.setNextKinematicTranslation({
      x: x + (axis === "x" ? offset : 0),
      y: y + (axis === "y" ? offset : 0),
      z: z + (axis === "z" ? offset : 0),
    });
  });

  return (
    <RigidBody
      ref={bodyRef}
      type="kinematicPosition"
      colliders={false}
      position={entity.position}
      canSleep={false}
    >
      <CuboidCollider
        args={halfSize(size)}
        friction={entity.friction ?? 1.5}
        restitution={0}
      />

      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={entity.color ?? "#ffcc33"}
          metalness={0.15}
          roughness={0.7}
        />
      </mesh>

      <mesh
        position={[0, size[1] / 2 + 0.002, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry
          args={[size[0] * 0.85, size[2] * 0.85]}
        />
        <meshStandardMaterial
          color="#ffffff"
          transparent
          opacity={0.12}
          depthWrite={false}
        />
      </mesh>
    </RigidBody>
  );
}

export function ConveyorBelt({ entity, paused = false, ballRef }) {
  const { world } = useRapier();

  const size = entity.size ?? [3, 0.2, 5];
  const [x, y, z] = entity.position;

  const speed = entity.speed ?? 2;
  const acceleration = entity.acceleration ?? 8;
  const direction = entity.direction ?? [0, 0, -1];
  const length = Math.hypot(direction[0], direction[2]) || 1;

  const dx = direction[0] / length;
  const dz = direction[2] / length;

  useBeforePhysicsStep(() => {
    if (paused) return;
    const ball = ballRef?.current;

    if (!ball) return;

    const position = ball.translation();
    const velocity = ball.linvel();

    const withinX = Math.abs(position.x - x) <= size[0] / 2;
    const withinZ = Math.abs(position.z - z) <= size[2] / 2;
    const surfaceY = y + size[1] / 2;

    const onBelt = Math.abs(position.y - surfaceY - 0.25) < 0.15;

    if (!withinX || !withinZ || !onBelt) {
      return;
    }

    const currentSpeed = velocity.x * dx + velocity.z * dz;
    const speedDifference = speed - currentSpeed;
    const correction = Math.max(-acceleration / 60, Math.min(acceleration / 60, speedDifference));
    const mass = ball.mass();

    ball.applyImpulse(
      {
        x: dx * correction * mass,
        y: 0,
        z: dz * correction * mass,
      },
      true
    );
  });

  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={entity.position}
    >
      <CuboidCollider
        args={size.map((value) => value / 2)}
        friction={1}
        restitution={0}
      />

      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={entity.color ?? "#27343a"}
          metalness={0.3}
          roughness={0.65}
        />
      </mesh>

      <mesh
        position={[0, size[1] / 2 + 0.004, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry
          args={[size[0] * 0.9, size[2] * 0.9]}
        />
        <meshStandardMaterial
          color="#00e5ff"
          transparent
          opacity={0.2}
        />
      </mesh>
    </RigidBody>
  );
}

export function Turnstile({ entity, paused = false }) {
  const bodyRef = useRef(null);
  const elapsedRef = useRef(0);

  const size = entity.size ?? [2, 1, 0.2];

  const speed = entity.speed ?? 1.5;
  const openAngle = entity.openAngle ?? Math.PI / 2;
  const phase = entity.phase ?? 0;

  const direction = entity.direction === -1 ? -1 : 1;

  const pivot = entity.pivot === "right" ? "right" : "left";

  const hingeX =
    pivot === "left"
      ? -size[0] / 2
      : size[0] / 2;

  useBeforePhysicsStep(() => {
    if (paused) return;
    const body = bodyRef.current;
    if (!body) return;

    elapsedRef.current += 1 / 60;

    const progress =
      (Math.sin(elapsedRef.current * speed + phase) + 1) / 2;

    const angle =
      progress * openAngle * direction;

    body.setNextKinematicRotation({
      x: 0,
      y: Math.sin(angle / 2),
      z: 0,
      w: Math.cos(angle / 2),
    });
  });

  return (
    <RigidBody
      ref={bodyRef}
      type="kinematicPosition"
      colliders={false}
      position={entity.position}
    >
      <CuboidCollider
        args={size.map((value) => value / 2)}
        position={[-hingeX, 0, 0]}
        restitution={0.4}
        friction={0.7}
      />

      <mesh
        position={[-hingeX, 0, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={entity.color ?? "#e0a340"}
          metalness={0.35}
          roughness={0.45}
        />
      </mesh>

      <mesh
        position={[0, 0, 0]}
        castShadow
      >
        <cylinderGeometry
          args={[0.12, 0.12, size[1] * 1.2, 16]}
        />
        <meshStandardMaterial
          color="#444444"
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>
    </RigidBody>
  );
}


export function Windmill({ entity, paused = false }) {
  const bladesRef = useRef(null);
  const angleRef = useRef(entity.phase ?? 0);

  const towerWidth = entity.towerWidth ?? 2.2;
  const towerHeight = entity.towerHeight ?? 4.8;
  const towerDepth = entity.towerDepth ?? 1.4;

  const openingWidth = Math.min(
    entity.openingWidth ?? 0.9,
    towerWidth - 0.2
  );

  const openingHeight = Math.min(
    entity.openingHeight ?? 0.85,
    towerHeight - 0.2
  );

  const bladeLength = entity.bladeLength ?? 2.7;
  const bladeWidth = entity.bladeWidth ?? 0.18;
  const bladeDepth = entity.bladeDepth ?? 0.12;

  const bladeCount = Math.max(
    2,
    Math.floor(entity.bladeCount ?? 4)
  );

  const speed = entity.speed ?? 1;
  const direction = entity.direction === -1 ? -1 : 1;

  const axleHeight = entity.axleHeight ?? towerHeight * 0.72;

  const towerColor = entity.towerColor ?? "#b6a18c";
  const bladeColor = entity.color ?? "#e8e1d5";
  const roofColor = entity.roofColor ?? "#704c3b";

  const sideWidth = (towerWidth - openingWidth) / 2;
  const upperHeight = towerHeight - openingHeight;

  // The arch is approximated by stepped rectangular
  // colliders, leaving a clear passage for the ball.
  const archShoulder = openingHeight * 0.7;
  const archCapHeight = openingHeight - archShoulder;
  const archCapWidth = openingWidth * 0.65;

  const towerParts = [
    {
      position: [
        -towerWidth / 2 + sideWidth / 2,
        towerHeight / 2,
        0,
      ],
      size: [sideWidth, towerHeight, towerDepth],
    },
    {
      position: [
        towerWidth / 2 - sideWidth / 2,
        towerHeight / 2,
        0,
      ],
      size: [sideWidth, towerHeight, towerDepth],
    },
    {
      position: [
        0,
        openingHeight + upperHeight / 2,
        0,
      ],
      size: [openingWidth, upperHeight, towerDepth],
    },
    {
      position: [
        -(openingWidth + archCapWidth) / 4,
        archShoulder + archCapHeight / 2,
        0,
      ],
      size: [
        (openingWidth - archCapWidth) / 2,
        archCapHeight,
        towerDepth,
      ],
    },
    {
      position: [
        (openingWidth + archCapWidth) / 4,
        archShoulder + archCapHeight / 2,
        0,
      ],
      size: [
        (openingWidth - archCapWidth) / 2,
        archCapHeight,
        towerDepth,
      ],
    },
  ];

  useBeforePhysicsStep(() => {
    if (paused) return;
    const body = bladesRef.current;
    if (!body) return;

    angleRef.current +=
      (1 / 60) * speed * direction;

    const halfAngle = angleRef.current / 2;

    body.setNextKinematicRotation({
      x: 0,
      y: 0,
      z: Math.sin(halfAngle),
      w: Math.cos(halfAngle),
    });
  });

  return (
    <group position={entity.position}>
      {/* Tall rectangular tower */}
      <RigidBody type="fixed" colliders={false}>
        {towerParts.map((part, index) => (
          <group key={index} position={part.position}>
            <CuboidCollider
              args={halfSize(part.size)}
              friction={0.85}
              restitution={0.15}
            />

            <mesh castShadow receiveShadow>
              <boxGeometry args={part.size} />
              <meshStandardMaterial
                color={towerColor}
                roughness={0.9}
              />
            </mesh>
          </group>
        ))}

        {/* Four-sided pyramid roof */}
        <mesh
          position={[0, towerHeight + 0.5, 0]}
          rotation={[0, Math.PI / 4, 0]}
          castShadow
          receiveShadow
        >
          <coneGeometry
            args={[
              Math.SQRT2 *
              Math.max(towerWidth, towerDepth) *
              0.55,
              1,
              4,
            ]}
          />
          <meshStandardMaterial
            color={roofColor}
            roughness={0.8}
            flatShading
          />
        </mesh>
      </RigidBody>

      {/* Upright rotating blades */}
      <RigidBody
        ref={bladesRef}
        type="kinematicPosition"
        colliders={false}
        position={[
          0,
          axleHeight,
          -towerDepth / 2 - bladeDepth / 2 - 0.12,
        ]}
        rotation={[0, 0, entity.phase ?? Math.PI / 4]}
        canSleep={false}
      >
        {Array.from(
          { length: bladeCount },
          (_, index) => {
            const angle =
              (index / bladeCount) * Math.PI * 2;

            // Each blade extends outwards from the axle.
            const distance = bladeLength / 2;

            const position = [
              Math.sin(angle) * distance,
              Math.cos(angle) * distance,
              0,
            ];

            const rotation = [0, 0, -angle];

            return (
              <group key={index}>
                <CuboidCollider
                  position={position}
                  rotation={rotation}
                  args={[
                    bladeWidth / 2,
                    bladeLength / 2,
                    bladeDepth / 2,
                  ]}
                  friction={0.6}
                  restitution={0.5}
                />

                <mesh
                  position={position}
                  rotation={rotation}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry
                    args={[
                      bladeWidth,
                      bladeLength,
                      bladeDepth,
                    ]}
                  />
                  <meshStandardMaterial
                    color={bladeColor}
                    roughness={0.65}
                    side={2}
                  />
                </mesh>
              </group>
            );
          }
        )}

        {/* Central blade hub */}
        <mesh
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.25, 0.25, 0.3, 20]} />
          <meshStandardMaterial
            color={entity.hubColor ?? "#555555"}
            metalness={0.4}
            roughness={0.5}
          />
        </mesh>
      </RigidBody>
    </group>
  );
}


export function SwingingPendulum({ entity, paused = false }) {
  const bodyRef = useRef(null);
  const elapsedRef = useRef(0);

  // position is the pivot, not the centre of the bob.
  const length = Math.max(0.6, entity.length ?? 1.5);
  const bobRadius = Math.max(0.2, entity.bobRadius ?? 0.45);
  const rodRadius = Math.max(0.025, entity.rodRadius ?? 0.055);
  const amplitude = Math.max(0, Math.min(Math.PI / 2.5, entity.amplitude ?? 0.6));
  const speed = Math.max(0, entity.speed ?? 1.5);
  const phase = entity.phase ?? 0;
  const axis = entity.axis === "z" ? "z" : "x";
  const direction = entity.direction === -1 ? -1 : 1;

  useBeforePhysicsStep(() => {
    if (paused) return;
    const body = bodyRef.current;
    if (!body) return;
    elapsedRef.current += 1 / 60;
    const angle = amplitude * Math.sin(elapsedRef.current * speed + phase) * direction;
    const half = angle / 2;
    // Rotate around world Z to sweep along X; around X to sweep along Z.
    body.setNextKinematicRotation(axis === "x"
      ? { x: 0, y: 0, z: Math.sin(half), w: Math.cos(half) }
      : { x: Math.sin(half), y: 0, z: 0, w: Math.cos(half) });
  });

  return (
    <RigidBody
      ref={bodyRef}
      type="kinematicPosition"
      colliders={false}
      position={entity.position ?? [0, 2.2, 3]}
      canSleep={false}
    >
      {/* Narrow physical rod; the sphere is the main striking obstacle. */}
      <CuboidCollider
        position={[0, -length / 2, 0]}
        args={[rodRadius, length / 2, rodRadius]}
        friction={entity.friction ?? 0.65}
        restitution={entity.restitution ?? 0.55}
      />
      <mesh position={[0, -length / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[rodRadius, rodRadius, length, 12]} />
        <meshStandardMaterial color={entity.rodColor ?? "#9ca3af"} metalness={0.6} roughness={0.4} />
      </mesh>
      <BallCollider
        position={[0, -length, 0]}
        args={[bobRadius]}
        friction={entity.friction ?? 0.65}
        restitution={entity.restitution ?? 0.55}
      />
      <mesh position={[0, -length, 0]} castShadow receiveShadow>
        <sphereGeometry args={[bobRadius, 24, 16]} />
        <meshStandardMaterial color={entity.color ?? "#ef4444"} metalness={0.45} roughness={0.4} />
      </mesh>
      <mesh castShadow>
        <sphereGeometry args={[rodRadius * 2.2, 12, 8]} />
        <meshStandardMaterial color={entity.pivotColor ?? "#374151"} metalness={0.5} roughness={0.4} />
      </mesh>
    </RigidBody>
  );
}


import { RigidBody, BallCollider, CuboidCollider } from "@react-three/rapier";
import { halfSize } from "./obstacleUtils";

export function Bumper({ entity }) {
  const radius = entity.radius ?? 0.5;

  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={entity.position}
      restitution={0.9}
      friction={0.4}
    >
      <BallCollider args={[radius]} />

      <mesh castShadow receiveShadow>
        <sphereGeometry args={[radius, 32, 32]} />
        <meshStandardMaterial
          color={entity.color ?? "#ff5555"}
          metalness={0.2}
          roughness={0.4}
        />
      </mesh>
    </RigidBody>
  );
}

export function Block({ entity }) {
  const size = entity.size ?? [1, 0.8, 1];

  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={entity.position}
      rotation={entity.rotation ?? [0, 0, 0]}
    >
      <CuboidCollider
        args={halfSize(size)}
        restitution={0.45}
      />

      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={entity.color ?? "#777777"}
        />
      </mesh>
    </RigidBody>
  );
}

export function Plateau({ entity }) {
  const [x, z] = entity.position ?? [0, 0];
  const radius = Math.max(0.1, entity.radius ?? 3);
  const height = Math.max(0.1, entity.height ?? 2);

  // The platform starts at ground level.
  const position = [x, height / 2, z];

  return (
    <RigidBody
      type="fixed"
      position={position}
      colliders={false}
    >
      <CuboidCollider
        args={[radius * 0.7, height / 2, radius * 0.7]}
        friction={0.9}
      />

      <mesh castShadow receiveShadow>
        <cylinderGeometry
          args={[radius, radius, height, 32]}
        />
        <meshStandardMaterial
          color={entity.color ?? "#705347"}
          roughness={0.95}
          flatShading
        />
      </mesh>
    </RigidBody>
  );
}

export function Cliff({ entity }) {
  const start = entity.start ?? [0, 0];
  const end = entity.end ?? [1, 0];

  const height = Math.max(0.1, entity.height ?? 3);
  const thickness = Math.max(
    0.1,
    entity.thickness ?? 0.5
  );

  const dx = end[0] - start[0];
  const dz = end[1] - start[1];

  const length = Math.hypot(dx, dz);

  if (length < 0.001) return null;

  const centerX = (start[0] + end[0]) / 2;
  const centerZ = (start[1] + end[1]) / 2;

  const angle = -Math.atan2(dz, dx);

  const size = [length, height, thickness];

  return (
    <RigidBody
      type="fixed"
      position={[centerX, height / 2, centerZ]}
      rotation={[0, angle, 0]}
      colliders={false}
    >
      <CuboidCollider
        args={halfSize(size)}
        friction={0.85}
      />

      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={entity.color ?? "#51413b"}
          roughness={1}
          flatShading
        />
      </mesh>
    </RigidBody>
  );
}

export function Ledge({ entity }) {
  const start = entity.start ?? [0, 0];
  const end = entity.end ?? [1, 0];

  const width = Math.max(0.1, entity.width ?? 2);
  const height = Math.max(0.1, entity.height ?? 2);
  const thickness = Math.max(
    0.1,
    entity.thickness ?? 0.3
  );

  const dx = end[0] - start[0];
  const dz = end[1] - start[1];

  const length = Math.hypot(dx, dz);

  if (length < 0.001) return null;

  const centerX = (start[0] + end[0]) / 2;
  const centerZ = (start[1] + end[1]) / 2;

  const angle = -Math.atan2(dz, dx);

  const size = [length, thickness, width];

  return (
    <RigidBody
      type="fixed"
      position={[centerX, height, centerZ]}
      rotation={[0, angle, 0]}
      colliders={false}
    >
      <CuboidCollider
        args={halfSize(size)}
        friction={0.9}
      />

      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={entity.color ?? "#806b56"}
          roughness={0.9}
        />
      </mesh>
    </RigidBody>
  );
}

// A gravity-driven annular bowl. Both the visible surface and the Rapier
// collider use the same triangles, so there is no invisible blocking floor.

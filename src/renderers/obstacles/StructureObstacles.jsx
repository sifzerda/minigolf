import { useMemo, useEffect } from "react";
import { BufferGeometry, Float32BufferAttribute, DoubleSide } from "three";
import { RigidBody, CuboidCollider, TrimeshCollider } from "@react-three/rapier";
import { buildStaticAssembly } from "../../courses/bricks";
import { geometryToTrimeshData } from "../../terrain/trimeshUtils.js";
import BrickAssemblyRenderer from "../BrickAssemblyRenderer";

export function Pipe({ entity }) {

  const radius = entity.radius ?? 0.8;
  const length = entity.length ?? 5;
  const thickness = entity.thickness ?? 0.12;
  const segments = Math.max(8, Math.floor(entity.segments ?? 16));
  const color = entity.color ?? "#647d88";
  const innerRadius = radius;
  const outerRadius = radius + thickness;
  const centerRadius = (innerRadius + outerRadius) / 2;
  const segmentWidth = 2 * centerRadius * Math.tan(Math.PI / segments) + 0.01;

  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={entity.position}
      rotation={entity.rotation ?? [0, 0, 0]}
    >
      {Array.from({ length: segments }, (_, index) => {
        const angle =
          (index / segments) * Math.PI * 2;

        const x = Math.cos(angle) * centerRadius;
        const y = Math.sin(angle) * centerRadius;

        return (
          <group
            key={index}
            position={[x, y, 0]}
            rotation={[0, 0, angle + Math.PI / 2]}
          >
            <CuboidCollider
              args={[
                segmentWidth / 2,
                thickness / 2,
                length / 2,
              ]}
              friction={0.65}
              restitution={0.1}
            />

            <mesh castShadow receiveShadow>
              <boxGeometry
                args={[
                  segmentWidth,
                  thickness,
                  length,
                ]}
              />
              <meshStandardMaterial
                color={color}
                metalness={0.4}
                roughness={0.5}
                side={2}
              />
            </mesh>
          </group>
        );
      })}
    </RigidBody>
  );
}

export function Funnel({ entity }) {
  const outerRadius = Math.max(0.7, entity.outerRadius ?? 2);
  const innerRadius = Math.min(
    outerRadius - 0.2,
    Math.max(0.3, entity.innerRadius ?? 0.4)
  );
  const depth = Math.max(0.15, entity.depth ?? 1);
  const segments = Math.max(16, Math.min(96, Math.floor(entity.segments ?? 48)));
  const rings = Math.max(2, Math.min(24, Math.floor(entity.rings ?? 8)));

  const geometry = useMemo(() => {
    const vertices = [];
    const indices = [];

    // Inner edge is at y=-depth, outer rim at y=0.
    // A slightly curved profile makes the bowl less abrupt at the rim.
    for (let ring = 0; ring <= rings; ring++) {
      const t = ring / rings;
      const radius = innerRadius + (outerRadius - innerRadius) * t;
      const y = -depth * (1 - t * t);
      for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        vertices.push(radius * Math.cos(angle), y, radius * Math.sin(angle));
      }
    }

    const stride = segments + 1;
    for (let ring = 0; ring < rings; ring++) {
      for (let i = 0; i < segments; i++) {
        const a = ring * stride + i;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        // Winding points upward and inward for the bowl surface.
        indices.push(a, b, c, b, d, c);
      }
    }

    const mesh = new BufferGeometry();
    mesh.setAttribute("position", new Float32BufferAttribute(vertices, 3));
    mesh.setIndex(indices);
    mesh.computeVertexNormals();
    return mesh;
  }, [outerRadius, innerRadius, depth, segments, rings]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const collider = useMemo(
    () => geometryToTrimeshData(geometry),
    [geometry]
  );

  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={entity.position ?? [0, 1, 0]}
      rotation={entity.rotation ?? [0, 0, 0]}
    >
      <TrimeshCollider
        args={collider}
        friction={entity.friction ?? 0.35}
        restitution={entity.restitution ?? 0.05}
      />
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial
          color={entity.color ?? "#607d8b"}
          metalness={entity.metalness ?? 0.2}
          roughness={entity.roughness ?? 0.65}
          side={DoubleSide}
        />
      </mesh>
    </RigidBody>
  );
}

// Kinematic pendulum: the pivot stays fixed while the rod and bob swing
// together in Rapier's fixed physics step. No impulses are scripted on the ball.
export function StaticAssemblyObstacle({ entity }) {
  const built = useMemo(
    () => buildStaticAssembly(entity),
    [entity]
  );

  return <BrickAssemblyRenderer entity={built} />;
}


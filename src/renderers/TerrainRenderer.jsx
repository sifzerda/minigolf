import { useMemo, useEffect } from "react";
import { RigidBody, TrimeshCollider } from "@react-three/rapier";
import { buildTerrain } from "../terrain/TerrainMesh";
import { cachedGeometry, geometryKey } from "../terrain/GeometryCache";
import { geometryToTrimeshData } from "../terrain/trimeshUtils";

const EMPTY_SECTIONS = [];

export default function TerrainRenderer({ terrain, sections = EMPTY_SECTIONS }) {
  const geometry = useMemo(() => {
    if (!terrain) return null;
    return cachedGeometry(geometryKey("terrain", terrain, sections),
      () => buildTerrain(terrain, sections).geometry);
  }, [terrain, sections]);

  const collider = useMemo(() => geometryToTrimeshData(geometry), [geometry]);
  useEffect(() => () => geometry?.dispose(), [geometry]);

  if (!geometry || !collider) return null;
  return (
    <RigidBody type="fixed" colliders={false}>
      <mesh geometry={geometry} receiveShadow castShadow>
        <meshStandardMaterial vertexColors roughness={0.9} metalness={0} side={2} />
      </mesh>
      <TrimeshCollider args={collider} />
    </RigidBody>
  );
}

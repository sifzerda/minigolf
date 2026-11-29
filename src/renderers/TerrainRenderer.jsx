import { useMemo, useEffect } from "react";
import { RigidBody, TrimeshCollider } from "@react-three/rapier";
import { buildTerrain } from "../terrain/TerrainMesh";
import { cachedGeometry, geometryKey, restoreGeometry } from "../terrain/GeometryCache";
import { geometryToTrimeshData } from "../terrain/trimeshUtils";

const EMPTY_SECTIONS = [];

export default function TerrainRenderer({ terrain, sections = EMPTY_SECTIONS, terrainData }) {
  const geometry = useMemo(() => {
    if (!terrain) return null;
    if (terrainData) {
      if (!terrainData.attributes.position?.array.length || terrainData.indices?.length === 0) return null;
      return restoreGeometry(terrainData);
    }
    return cachedGeometry(geometryKey("terrain", terrain, sections),
      () => buildTerrain(terrain, sections).geometry);
  }, [terrain, sections, terrainData]);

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

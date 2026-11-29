import { memo, useLayoutEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGamePaused } from '../context/GamePauseContext';

const tree = new THREE.Object3D();
const part = new THREE.Object3D();
const matrix = new THREE.Matrix4();
const OFFSETS = [1.8, 0.7];

function updateTrees(meshes, positions, time) {
  if (meshes.some(mesh => !mesh)) return;
  positions.forEach((position, index) => {
    const phase = index * 0.8;
    tree.position.set(...position);
    tree.rotation.set(Math.cos(time * 0.65 + phase) * 0.015, 0, Math.sin(time * 0.8 + phase) * 0.025);
    tree.updateMatrix();
    meshes.forEach((mesh, i) => {
      part.position.set(0, OFFSETS[i], 0);
      part.updateMatrix();
      matrix.multiplyMatrices(tree.matrix, part.matrix);
      mesh.setMatrixAt(index, matrix);
    });
  });
  meshes.forEach(mesh => { mesh.instanceMatrix.needsUpdate = true; });
}

function Decorations({ positions, animate = true, shadows = true }) {
  const foliage = useRef(null);
  const trunk = useRef(null);
  const time = useRef(0);
  const paused = useGamePaused();
  useLayoutEffect(() => {
    time.current = 0;
    updateTrees([foliage.current, trunk.current], positions, 0);
  }, [positions, animate]);
  useFrame((_, delta) => {
    if (paused || !animate || !positions.length) return;
    time.current += Math.min(delta, 0.05);
    updateTrees([foliage.current, trunk.current], positions, time.current);
  });
  if (!positions.length) return null;
  return (
    <>
      <instancedMesh ref={foliage} args={[undefined, undefined, positions.length]} castShadow={shadows} frustumCulled={false}>
        <coneGeometry args={[1, 2.4, 8]} />
        <meshStandardMaterial color="#367b42" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={trunk} args={[undefined, undefined, positions.length]} castShadow={shadows} frustumCulled={false}>
        <cylinderGeometry args={[0.12, 0.18, 1.4, 8]} />
        <meshStandardMaterial color="#65432e" />
      </instancedMesh>
    </>
  );
}
export default memo(Decorations);

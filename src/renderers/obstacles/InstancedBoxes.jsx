import { useLayoutEffect, useRef } from "react";
import { Object3D } from "three";

// All transforms are local to the parent rigid body. Colliders stay separate.
export default function InstancedBoxes({ parts, color, roughness = 0.85, metalness = 0, side = 0 }) {
  const meshRef = useRef(null);
  useLayoutEffect(() => {
    const mesh = meshRef.current;
    const transform = new Object3D();
    parts.forEach(({ position, rotation, size }, index) => {
      transform.position.set(...position);
      transform.rotation.set(...(rotation ?? [0, 0, 0]));
      transform.scale.set(...size);
      transform.updateMatrix();
      mesh.setMatrixAt(index, transform.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();
  }, [parts]);
  return (
    <instancedMesh key={parts.length} ref={meshRef} args={[undefined, undefined, parts.length]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} side={side} />
    </instancedMesh>
  );
}

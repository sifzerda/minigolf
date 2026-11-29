import { memo, useMemo } from 'react';
import useGraphicsStore from '../store/useGraphicsStore.js';
import { getGraphicsPreset } from '../store/graphicsPresets.js';
import { getCourseContentBounds } from '../courses/courseTools.js';
import { resolveEnvironment } from '../environment/environmentConfig.js';
import { getEnvironmentBounds, getTreePositions, GROUND_SIZE, GROUND_Y } from '../environment/environmentLayout.js';
import LightingRenderer from './LightingRenderer';
import Decorations from './Decorations';

function EnvironmentRenderer({ course }) {
  const graphics = getGraphicsPreset(useGraphicsStore(s => s.quality));
  const environment = useMemo(() => resolveEnvironment(course.appearance), [course]);
  const positions = useMemo(() => getTreePositions(getEnvironmentBounds(
    getCourseContentBounds(course), course.terrain)), [course]);

  return (
    <>
      <color attach="background" args={[environment.background]} />
      <fog attach="fog" args={[environment.fog, environment.fogNear, environment.fogFar]} />
      <LightingRenderer environment={environment} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND_Y, 0]} receiveShadow>
        <planeGeometry args={[GROUND_SIZE, GROUND_SIZE]} />
        <meshStandardMaterial color={environment.ground} roughness={1} metalness={0} />
      </mesh>
      <Decorations positions={positions} animate={graphics.animateDecorations} shadows={graphics.decorationShadows} />
    </>
  );
}
export default memo(EnvironmentRenderer);

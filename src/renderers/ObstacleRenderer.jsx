import { OBSTACLE_COMPONENTS } from "./obstacles/obstacleRegistry";

export default function ObstacleRenderer({ entity, ballRef, paused = false }) {
  const Component = OBSTACLE_COMPONENTS[entity.type];

  if (!Component) return null;

  return <Component entity={entity} ballRef={ballRef} paused={paused} />;
}

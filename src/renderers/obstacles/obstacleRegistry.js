import { Bumper, Block, Plateau, Cliff, Ledge } from "./StaticObstacles";
import { MovingBarrier, MovingPlatform, ConveyorBelt, Turnstile, Windmill, SwingingPendulum } from "./MovingObstacles";
import { Pipe, Funnel, StaticAssemblyObstacle } from "./StructureObstacles";
import { WaterHazard } from "./WaterHazard";
import { VerticalLoop, HorizontalLoop, InclinedLoop } from "../LoopObstacle";
import BrickAssemblyRenderer from "../BrickAssemblyRenderer";

export const OBSTACLE_COMPONENTS = {
  assembly: BrickAssemblyRenderer,

  block: Block,
  bridge: StaticAssemblyObstacle,
  tunnel: StaticAssemblyObstacle,
  elevatedPath: StaticAssemblyObstacle,

  // Basic obstacles
  bumper: Bumper,
  plateau: Plateau,
  cliff: Cliff,
  ledge: Ledge,

  // Moving obstacles
  movingBarrier: MovingBarrier,
  movingPlatform: MovingPlatform,
  conveyorBelt: ConveyorBelt,
  turnstile: Turnstile,
  windmill: Windmill,
  swingingPendulum: SwingingPendulum,

  // Specialised geometry
  pipe: Pipe,
  funnel: Funnel,
  verticalLoop: VerticalLoop,
  horizontalLoop: HorizontalLoop,
  inclinedLoop: InclinedLoop,

  // Hazards
  waterHazard: WaterHazard,
};


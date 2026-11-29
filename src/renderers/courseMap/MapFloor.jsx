import { getFloorPolygons, polygonToPath } from "./mapGeometry.js";

export function MapFloor({ section, project }) {
  const polygons = getFloorPolygons(section);

  if (!polygons.length) return null;

  return (
    <g>
      {polygons.map((polygon, index) => {
        const path = polygonToPath(polygon, project);

        if (!path) return null;

        return (
          <path
            key={index}
            d={path}
            fill={section.color ?? "#328b50"}
            fillRule="evenodd"
            stroke="#a67b52"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        );
      })}
    </g>
  );
}

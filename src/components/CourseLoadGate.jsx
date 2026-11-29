import { recordDiagnostic, installDiagnostics } from "../dev/diagnostics.js";
import { useEffect, useState } from "react";
import { loadCourse } from "../courses";
import { prepareCourseTerrain } from "../terrain/prepareCourseTerrain.js";

export default function CourseLoadGate({ index, prepareTerrain = false, onBack, children }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (import.meta.env.DEV && !globalThis.miniGolfDiagnostics) installDiagnostics();
  }, []);
  useEffect(() => {
    const start = import.meta.env.DEV ? performance.now() : 0;
    let active = true;
    loadCourse(index).then(async course => {
      const terrainData = prepareTerrain && active ? await prepareCourseTerrain(course) : null;
      if (active) {
        if (import.meta.env.DEV) recordDiagnostic("course-ready", { index, prepareTerrain, ms: performance.now() - start });
        setResult({ index, prepareTerrain, attempt, course, terrainData });
      }
    }).catch(error => {
      if (active) setResult({ index, prepareTerrain, attempt, error });
    });
    return () => { active = false; };
  }, [index, prepareTerrain, attempt]);
  const current = result?.index === index && result.prepareTerrain === prepareTerrain && result.attempt === attempt ? result : null;
  if (current?.course) return children(current.course, current.terrainData);
  return <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-white" role="status">
    <p>{current?.error ? `Unable to load course: ${current.error.message}` : `Loading course ${index + 1}…`}</p>
    {current?.error && <button onClick={() => setAttempt(a => a + 1)}>Retry</button>}
    <button onClick={onBack}>Back to course selection</button>
  </div>;
}

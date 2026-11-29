import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { getGeometryCacheStats } from '../terrain/GeometryCache.js';
import { summarizeFrames } from './frameMetrics.js';
import { publishFrameMetrics } from './diagnostics.js';

export default function PerformanceMonitor({ course, quality, paused }) {
  const output = useRef(null);
  const window = useRef({ start: null, previous: null, samples: [] });
  useEffect(() => {
    window.current = { start: null, previous: null, samples: [] };
    if (output.current) output.current.textContent = 'Sampling…';
    const reset = () => { window.current = { start: null, previous: null, samples: [] }; };
    document.addEventListener('visibilitychange', reset);
    return () => document.removeEventListener('visibilitychange', reset);
  }, [course, quality, paused]);
  useFrame(({ gl }) => {
    if (document.hidden) return;
    const now = performance.now();
    const w = window.current;
    if (w.previous === null) { w.previous = w.start = now; return; }
    w.samples.push(now - w.previous);
    w.previous = now;
    if (now - w.start < 1000) return;
    const frames = summarizeFrames(w.samples);
    // useFrame runs before rendering; gl.info describes the previous render.
    const { calls, triangles } = gl.info.render;
    const { geometries, textures } = gl.info.memory;
    const cache = getGeometryCacheStats();
    const metrics = { course, quality, paused, ...frames, calls, triangles, geometries, textures, cache };
    publishFrameMetrics(metrics);
    if (output.current) output.current.textContent = [
      `DEV · ${quality}${paused ? ' · paused' : ''}`,
      `${frames.fps.toFixed(1)} FPS | p95 ${frames.p95Ms.toFixed(1)} ms`,
      `Draws ${calls} | tris ${triangles.toLocaleString()}`,
      `Geometries ${geometries} | textures ${textures}`,
      `Cache ${cache.entries} · ${(cache.bytes / 1048576).toFixed(1)} MiB`,
    ].join('\n');
    w.start = now; w.samples = [];
  });
  return <Html fullscreen style={{ pointerEvents: 'none' }}><pre ref={output} style={{position:'absolute', top:8, right:8, margin:0, background:'#000c', color:'#fff', padding:8, fontSize:11, pointerEvents:'none'}}>Sampling…</pre></Html>;
}

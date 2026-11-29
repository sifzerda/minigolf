export const GRAPHICS_PRESETS = Object.freeze({
  low: Object.freeze({ dpr: 1, shadows: false, decorationShadows: false, animateDecorations: false, fps: 30, idleFps: 8 }),
  balanced: Object.freeze({ dpr: [1, 1.25], shadows: "soft", decorationShadows: true, animateDecorations: true, fps: 45, idleFps: 10 }),
  high: Object.freeze({ dpr: [1, 1.5], shadows: "soft", decorationShadows: true, animateDecorations: true, fps: 60, idleFps: 15 }),
});
export function normalizeGraphicsQuality(value) {
  return Object.hasOwn(GRAPHICS_PRESETS, value) ? value : "balanced";
}
export function getGraphicsPreset(value) {
  return GRAPHICS_PRESETS[normalizeGraphicsQuality(value)];
}

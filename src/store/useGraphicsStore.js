import { create } from "zustand";
import { persist } from "zustand/middleware";
import { normalizeGraphicsQuality } from "./graphicsPresets.js";

export default create(persist((set, get) => ({
  quality: "balanced",
  setQuality(value) {
    const quality = normalizeGraphicsQuality(value);
    if (get().quality !== quality) set({ quality });
  },
}), {
  name: "mini-golf-graphics",
  partialize: ({ quality }) => ({ quality }),
  merge: (saved, current) => ({ ...current, quality: normalizeGraphicsQuality(saved?.quality) }),
}));

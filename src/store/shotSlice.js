import { initialGame } from "./gameDefaults.js";
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export const createShotSlice = (set, get) => ({
  power: initialGame.power,
  aimAngle: initialGame.aimAngle,
  topSpin: initialGame.topSpin,
  sideSpin: initialGame.sideSpin,
  chargeMode: initialGame.chargeMode,
  cameraDistance: initialGame.cameraDistance,
  cameraMode: initialGame.cameraMode,
  charging: initialGame.charging,
  shotRequest: initialGame.shotRequest,
  shotSequence: 0,
  requestShot: (power, angle, jump = false) => {
    const state = get();

    if (
      state.completed ||
      state.gameComplete ||
      state.shotRequest
    ) {
      return false;
    }

    const id = state.shotSequence + 1;

    set({
      shotSequence: id,
      shotRequest: {
        id,
        power: clamp(power, 0.1, 1),
        angle,
        jump,
      },
      charging: false,
    });

    return true;
  },

  clearShotRequest: (id) =>
    set((state) =>
      state.shotRequest?.id === id
        ? { shotRequest: null }
        : state
    ),

  setPower: (power) =>
    set({ power: clamp(power, 0.1, 1) }),

  setAimAngle: (aimAngle) =>
    set({ aimAngle }),

  setTopSpin: (value) =>
    set({ topSpin: clamp(value, -1, 1) }),

  setSideSpin: (value) =>
    set({ sideSpin: clamp(value, -1, 1) }),

  resetSpin: () =>
    set({ topSpin: 0, sideSpin: 0 }),

  setChargeMode: (mode) =>
    set({
      chargeMode:
        mode === "jump" ? "jump" : "normal",
    }),

  setCameraDistance: (distance) =>
    set({
      cameraDistance: clamp(distance, 4, 15),
    }),

  setCameraMode: (mode) =>
    set({
      cameraMode:
        mode === "overview"
          ? "overview"
          : "follow",
    }),

  toggleCameraMode: () =>
    set((state) => ({
      cameraMode:
        state.cameraMode === "follow"
          ? "overview"
          : "follow",
    })),

  setCharging: (charging) =>
    set({ charging }),

});

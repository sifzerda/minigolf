import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createProfileStorage, PROFILE_KEY } from "./profileStorage.js";

export const CLUB_COLORS = {
  orange: "#f36b4e",
  black: "#222222",
  yellow: "#f4d900",
  blue: "#344dc6",
  red: "#e32636",
  green: "#17a34a",
};

const useSettingsStore = create(persist((set, get) => ({
  clubColor: "blue",
  setClubColor: (value) => {
    const clubColor = Object.hasOwn(CLUB_COLORS, value) ? value : "blue";
    if (get().clubColor !== clubColor) set({ clubColor });
  },
}), {
  name: PROFILE_KEY,
  storage: createProfileStorage("clubColor"),
  partialize: ({ clubColor }) => ({ clubColor }),
}));

export default useSettingsStore;

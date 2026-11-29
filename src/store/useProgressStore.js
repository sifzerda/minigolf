import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createProgressSlice } from "./progressSlice.js";
import { courses } from "../courses";
import { createProfileStorage, PROFILE_KEY } from "./profileStorage.js";

const useProgressStore = create(persist((set, get) => createProgressSlice(set, get, courses), {
  name: PROFILE_KEY,
  storage: createProfileStorage("bestScores"),
  partialize: ({ bestScores }) => ({ bestScores }),
}));

export default useProgressStore;

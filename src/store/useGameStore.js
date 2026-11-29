import { create } from "zustand";
import { courses } from "../courses";
import useProgressStore from "./useProgressStore.js";
import { createShotSlice } from "./shotSlice.js";
import { createSessionSlice } from "./sessionSlice.js";

// Session and shot slices share one atomic, non-persistent store.
const useGameStore = create((set, get) => ({
  ...createSessionSlice(set, get, courses, useProgressStore.getState),
  ...createShotSlice(set, get),
}));

export default useGameStore;

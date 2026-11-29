import { initialGame } from "./gameDefaults.js";

export const createSessionSlice = (set, get, courses, getProgress) => ({
  ...initialGame,
  recordStroke: () =>
    set((state) =>
      state.completed || state.gameComplete
        ? state
        : { strokes: state.strokes + 1 }
    ),

  completeHole: () => {
    const state = get();
    if (state.completed || state.gameComplete) return;
    const course = courses[state.courseIndex];
    if (!course) return;
    const result = {
      courseId: course.id,
      name: course.name,
      par: course.par,
      strokes: state.strokes,
    };
    set({
      completed: true,
      gameComplete: state.courseIndex === courses.length - 1,
      charging: false,
      shotRequest: null,
      results: [...state.results.filter((item) => item.courseId !== course.id), result],
    });
    getProgress().recordBestScore(course.id, state.strokes);
  },

  nextCourse: () =>
    set((state) => {
      if (
        !state.completed ||
        state.gameComplete
      ) {
        return state;
      }

      const nextIndex =
        state.courseIndex + 1;

      if (nextIndex >= courses.length) {
        return state;
      }

      return {
        courseIndex: nextIndex,
        sessionId: state.sessionId + 1,
        strokes: 0,
        completed: false,
        gameComplete: false,
        charging: false,
        shotRequest: null,
        power: 0.5,
        aimAngle: 0,
        cameraMode: "follow",
      };
    }),

  selectCourse: (index) => {
    if (!getProgress().isCourseUnlocked(index)) {
      return false;
    }

    set((state) => ({
      courseIndex: index,
      sessionId: state.sessionId + 1,
      strokes: 0,
      results: [],
      completed: false,
      gameComplete: false,
      charging: false,
      shotRequest: null,
      power: 0.5,
      aimAngle: 0,
      cameraMode: "follow",
    }));

    return true;
  },

  restartCourse: () =>
    set((state) => {
      const course =
        courses[state.courseIndex];

      return {
        sessionId: state.sessionId + 1,
        strokes: 0,
        completed: false,
        gameComplete: false,
        charging: false,
        shotRequest: null,
        power: 0.5,
        aimAngle: 0,
        cameraMode: "follow",
        results: state.results.filter(
          (result) =>
            result.courseId !== course?.id
        ),
      };
    }),

  resetGame: () =>
    set((state) => ({
      ...initialGame,
      sessionId: state.sessionId + 1,
    })),

  clearProgress: () => {
    getProgress().clearBestScores();
    get().resetGame();
  },
});

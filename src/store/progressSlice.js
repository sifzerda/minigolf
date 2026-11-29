export const createProgressSlice = (set, get, courses) => ({
  bestScores: {},
  isCourseUnlocked: (index) => Number.isInteger(index) && index >= 0 &&
    index < courses.length && (index === 0 ||
      get().bestScores[courses[index - 1].id] !== undefined),
  recordBestScore: (courseId, strokes) => {
    const bestScores = get().bestScores;
    if (bestScores[courseId] !== undefined && bestScores[courseId] <= strokes) return;
    set({ bestScores: { ...bestScores, [courseId]: strokes } });
  },
  clearBestScores: () => {
    if (Object.keys(get().bestScores).length) set({ bestScores: {} });
  },
});

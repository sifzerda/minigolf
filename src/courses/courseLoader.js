export function createCourseLoader(courses, modules) {
  const pending = new Map();
  return function loadCourse(index) {
    const metadata = Number.isInteger(index) && index >= 0 ? courses[index] : null;
    if (!metadata) return Promise.reject(new Error("Course not found"));
    if (!pending.has(index)) {
      const path = `./course${String(metadata.number).padStart(2, "0")}.js`;
      const promise = Promise.resolve().then(() => {
        if (typeof modules[path] !== "function") throw new Error(`Course module not found: ${path}`);
        return modules[path]();
      }).then(course => {
        if (!course || ["id", "name", "par"].some(key => course[key] !== metadata[key])) {
          throw new Error(`Course metadata mismatch: ${path}`);
        }
        return course;
      }).catch(error => { pending.delete(index); throw error; });
      pending.set(index, promise);
    }
    return pending.get(index);
  };
}

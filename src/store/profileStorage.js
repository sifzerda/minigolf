// Both persistent stores retain the original storage key and envelope.
// Each writes only its own field, preserving the other store and legacy data.
export const PROFILE_KEY = "mini-golf-progress";

export function createProfileStorage(field, getStorage = () => globalThis.localStorage) {
  function read(key) {
    try {
      const raw = getStorage()?.getItem(key);
      const value = raw ? JSON.parse(raw) : null;
      return value && typeof value.state === "object" && value.state !== null
        ? value : null;
    } catch {
      return null;
    }
  }
  return {
    getItem(key) {
      const value = read(key);
      if (!value || !Object.hasOwn(value.state, field)) return null;
      return { version: value.version ?? 0, state: { [field]: value.state[field] } };
    },
    setItem(key, value) {
      const previous = read(key);
      const next = {
        ...previous,
        version: value.version ?? previous?.version ?? 0,
        state: { ...previous?.state, [field]: value.state[field] },
      };
      try {
        const storage = getStorage();
        const serialized = JSON.stringify(next);
        if (storage?.getItem(key) !== serialized) storage?.setItem(key, serialized);
      } catch (error) {
        console.warn("Unable to save mini-golf profile", error);
      }
    },
    removeItem(key) {
      const previous = read(key);
      if (!previous) return;
      delete previous.state[field];
      try {
        getStorage()?.setItem(key, JSON.stringify(previous));
      } catch (error) {
        console.warn("Unable to remove mini-golf profile field", error);
      }
    },
  };
}

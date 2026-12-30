// Remembers small values in this browser tab. The software still works if storage is switched off.
export function createTabStorage(key) {
  const attempt = (work) => {
    try {
      return work();
    } catch {
      return null;
    }
  };
  return {
    get: () => attempt(() => sessionStorage.getItem(key)),
    set: (value) => attempt(() => (value ? sessionStorage.setItem(key, value) : sessionStorage.removeItem(key))),
  };
}

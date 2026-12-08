// localStorage namespaced per app, so each /<app_name> keeps its own login data.
// Falls back to memory where storage is blocked (some private modes and in-app browsers).
export function createAppStorage(prefix: string) {
  const memory = new Map<string, string>();
  const full = (key: string) => `${prefix}:${key}`;

  return {
    get<T>(key: string): T | null {
      try {
        const raw = memory.get(full(key)) ?? localStorage.getItem(full(key));
        return raw ? (JSON.parse(raw) as T) : null;
      } catch {
        return null;
      }
    },

    set(key: string, value: unknown): void {
      const raw = JSON.stringify(value);
      try {
        localStorage.setItem(full(key), raw);
        memory.delete(full(key));
      } catch {
        memory.set(full(key), raw);
      }
    },

    remove(key: string): void {
      memory.delete(full(key));
      try {
        localStorage.removeItem(full(key));
      } catch {
        // Nothing was stored there.
      }
    },
  };
}

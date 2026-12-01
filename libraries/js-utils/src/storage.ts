/** Safe JSON storage wrappers: never throw (private mode, quota, SSR). Keys are namespaced `gfk:`. */
type Kind = 'local' | 'session';

const store = (kind: Kind): Storage | undefined => {
  try {
    return kind === 'local' ? globalThis.localStorage : globalThis.sessionStorage;
  } catch {
    return undefined;
  }
};

export function createStorage(namespace = 'gfk', kind: Kind = 'local') {
  const key = (k: string): string => `${namespace}:${k}`;
  return {
    get<T>(k: string, fallback: T): T {
      try {
        const raw = store(kind)?.getItem(key(k));
        return raw == null ? fallback : (JSON.parse(raw) as T);
      } catch {
        return fallback;
      }
    },
    set<T>(k: string, value: T): boolean {
      try {
        store(kind)?.setItem(key(k), JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    remove(k: string): void {
      try {
        store(kind)?.removeItem(key(k));
      } catch {
        /* ignore */
      }
    },
  };
}

/** Default `localStorage` wrapper under the `gfk:` namespace. */
export const storage = createStorage();

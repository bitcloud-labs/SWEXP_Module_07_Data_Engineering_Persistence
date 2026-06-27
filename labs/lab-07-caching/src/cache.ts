/**
 * Lab 07 — Cache-aside with TTL, invalidation, and a stampede guard. See README.md.
 */

export type Loader<T> = () => Promise<T>;

export interface Cache {
  get<T>(key: string, ttlMs: number, loader: Loader<T>): Promise<T>;
  invalidate(key: string): void;
  /** Test hook: force an entry to be expired. */
  _expire(key: string): void;
}

interface Entry {
  value: unknown;
  expiresAt: number;
}

/**
 * Build a cache-aside store.
 * @param nowFn injectable clock (defaults to Date.now) so tests control time.
 */
export function makeCache(nowFn: () => number = () => Date.now()): Cache {
  const store = new Map<string, Entry>();
  const inflight = new Map<string, Promise<unknown>>();

  return {
    async get<T>(key: string, ttlMs: number, loader: Loader<T>): Promise<T> {
      // TODO:
      //   1) fresh hit? (store has key AND entry.expiresAt > nowFn()) -> return entry.value
      //   2) a load already in flight for this key? -> return that promise (stampede guard)
      //   3) otherwise start ONE load: await loader(), store { value, expiresAt: nowFn() + ttlMs },
      //      delete the inflight entry, return value. Register the promise in `inflight` BEFORE awaiting.
      return loader();
    },

    invalidate(key: string): void {
      // TODO: store.delete(key)
    },

    _expire(key: string): void {
      const e = store.get(key);
      if (e) e.expiresAt = 0;
    },
  };
}

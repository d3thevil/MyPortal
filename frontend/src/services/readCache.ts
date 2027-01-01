export type CacheEntry<T> = {
  promise: Promise<T>;
  expires: number;
  controller: AbortController;
  readers: number;
};

function subscribe<T>(entry: CacheEntry<T>, signal: AbortSignal) {
  if (entry.expires !== Infinity) return entry.promise;
  entry.readers++;
  const release = () => {
    if (--entry.readers === 0 && entry.expires === Infinity)
      entry.controller.abort();
  };
  signal.addEventListener("abort", release, { once: true });
  return entry.promise.finally(() =>
    signal.removeEventListener("abort", release),
  );
}

export function cached<T>(
  cache: Map<string, CacheEntry<T>>,
  key: string,
  signal: AbortSignal,
  load: (signal: AbortSignal) => Promise<T>,
  ttl = 30_000,
  limit = 30,
) {
  if (signal.aborted) return Promise.reject(signal.reason);
  const hit = cache.get(key);
  if (hit && !hit.controller.signal.aborted && hit.expires > Date.now()) {
    cache.delete(key);
    cache.set(key, hit);
    return subscribe(hit, signal);
  }
  cache.delete(key);
  const controller = new AbortController();
  const entry: CacheEntry<T> = {
    controller,
    readers: 0,
    expires: Infinity,
    promise: load(controller.signal).then(
      (data) => {
        entry.expires = Date.now() + ttl;
        return data;
      },
      (error: unknown) => {
        if (cache.get(key) === entry) cache.delete(key);
        throw error;
      },
    ),
  };
  cache.set(key, entry);
  if (cache.size > limit) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  return subscribe(entry, signal);
}

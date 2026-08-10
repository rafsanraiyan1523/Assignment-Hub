"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api/client";

interface UseApiDataResult<T> {
  data: T | undefined;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * Fetches `loader()` on mount (and whenever `deps` change or `refetch()` is called), tracking
 * loading/error state consistently.
 *
 * `isLoading` only reflects the *first* successful load, not subsequent refetches (e.g. after a
 * page calls `refetch()` to pick up a mutation it just made). This matters beyond polish: several
 * pages gate their entire render on `if (isLoading) return <LoadingState />`, and if refetches set
 * that flag too, the whole subtree - including any child component's own local state, such as a
 * "saved!" success message - unmounts and remounts on every refetch, silently destroying that
 * state. Keeping stale data on screen during a refetch avoids that class of bug entirely.
 */
export function useApiData<T>(loader: () => Promise<T>, deps: unknown[] = []): UseApiDataResult<T> {
  const [data, setData] = useState<T>();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const hasLoadedOnce = useRef(false);
  // A single literal-array dependency, keyed off the caller-supplied deps, keeps the effect's own
  // dependency list a static array literal (required by the react-hooks lint rules) regardless of
  // how many/which values the caller passes in `deps`.
  const depsKey = JSON.stringify(deps);

  useEffect(() => {
    let cancelled = false;
    if (!hasLoadedOnce.current) {
      setIsLoading(true);
    }
    // The standard data-fetching-hook pattern (reset to loading, then resolve): a deliberate,
    // well-understood exception to the new set-state-in-effect rule, not an accidental cascade.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setError(null);

    loader()
      .then((result) => {
        if (cancelled) return;
        setData(result);
        hasLoadedOnce.current = true;
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Failed to load data.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `loader` is intentionally excluded: callers pass a fresh inline function each render, and `depsKey` already captures when a re-fetch is actually needed.
  }, [depsKey, reloadToken]);

  const refetch = useCallback(() => setReloadToken((token) => token + 1), []);

  return { data, isLoading, error, refetch };
}

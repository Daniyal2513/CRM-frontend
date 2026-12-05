import { useEffect, useState } from "react";
import { api, ApiError } from "./lib/api";

/** Tell every mounted view to reload its data (after a create/update). */
export const notifyChanged = () => window.dispatchEvent(new Event("crm:changed"));

export function useFetch<T>(path: string, fallback: T) {
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const h = () => setTick((t) => t + 1);
    window.addEventListener("crm:changed", h);
    return () => window.removeEventListener("crm:changed", h);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api<T>(path)
      .then((d) => { if (!cancelled) { setData(d); setError(null); } })
      .catch((e) => { if (!cancelled) setError(e instanceof ApiError ? e.code : "network_error"); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [path, tick]);

  return { data, loading, error };
}

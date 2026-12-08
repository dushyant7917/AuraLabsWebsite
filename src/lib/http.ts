const TIMEOUT_MS = 20_000;

/**
 * A JSON request with a timeout that also covers reading the response. Throws when there is no
 * complete answer (offline, dropped, timed out). A body that is not JSON reads as null.
 */
export async function requestJson<T>(url: string, init: RequestInit = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: init.body ? { "Content-Type": "application/json" } : undefined,
    });
    const text = await res.text();
    let body: T | null = null;
    try {
      body = JSON.parse(text) as T;
    } catch {
      // Not JSON: the status still says what happened.
    }
    return { status: res.status, ok: res.ok, body };
  } finally {
    clearTimeout(timer);
  }
}

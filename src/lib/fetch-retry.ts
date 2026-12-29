export interface RetryOptions {
  /** Per-attempt timeout in milliseconds. */
  timeoutMs?: number;
  /** Total retry attempts after the initial try. */
  maxRetries?: number;
  /** Base delay in ms for exponential backoff. */
  baseDelayMs?: number;
  /** Maximum backoff cap in ms. */
  maxDelayMs?: number;
  /** Optional custom sleep (useful in unit tests). */
  sleep?: (ms: number) => Promise<void>;
}

const defaultSleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

function isRetryableStatus(status: number): boolean {
  return status === 429 || (status >= 500 && status <= 599);
}

function backoffWithJitter(
  attempt: number,
  baseDelayMs: number,
  maxDelayMs: number,
): number {
  const exp = Math.min(maxDelayMs, baseDelayMs * 2 ** attempt);
  const jitter = Math.random() * (exp * 0.35);
  return Math.round(exp + jitter);
}

/**
 * Wraps `fetch` with an AbortController timeout and exponential backoff + jitter
 * for transient network failures, 429 rate limits, and 5xx responses.
 */
export async function fetchWithRetry(
  url: string | URL,
  init: RequestInit = {},
  options: RetryOptions = {},
): Promise<Response> {
  const timeoutMs = options.timeoutMs ?? 5000;
  const maxRetries = options.maxRetries ?? 2;
  const baseDelayMs = options.baseDelayMs ?? 250;
  const maxDelayMs = options.maxDelayMs ?? 3000;
  const sleep = options.sleep ?? defaultSleep;

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...init,
        signal: controller.signal,
      });

      if (response.ok || !isRetryableStatus(response.status) || attempt === maxRetries) {
        return response;
      }

      lastError = new Error(`Transient HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
      if (attempt === maxRetries) {
        throw error;
      }
    } finally {
      clearTimeout(timer);
    }

    await sleep(backoffWithJitter(attempt, baseDelayMs, maxDelayMs));
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Request failed after retries");
}

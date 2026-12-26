import { ApiError, networkError, parseApiError } from "./errors";

// The OpenAPI document describes the bare DTO, but every real response is wrapped as { success: true, data }
// (ResponseInterceptor, D-028). `unwrap` removes the envelope and turns failures into ApiError. Backend gap: the
// swagger schema does not model the envelope, so the generated types stay "the DTO" and this is the one place that knows.
interface FetchResult<T> {
  data?: T;
  error?: unknown;
  response: Response;
}

export async function unwrap<T>(request: Promise<FetchResult<T>>): Promise<T> {
  let result: FetchResult<T>;
  try {
    result = await request;
  } catch {
    throw networkError();
  }
  const { response, data, error } = result;
  if (!response.ok) throw parseApiError(response.status, error);
  const envelope = data as unknown as { data?: T } | undefined;
  return envelope?.data as T;
}

/** One automatic retry when no answer arrived at all. Callers keep the same Idempotency-Key for both tries. */
export async function retryOnNetworkError<T>(attempt: () => Promise<T>): Promise<T> {
  try {
    return await attempt();
  } catch (err) {
    if (err instanceof ApiError && err.code === "NETWORK") return attempt();
    throw err;
  }
}

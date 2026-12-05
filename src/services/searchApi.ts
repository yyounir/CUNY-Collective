import { parseQueryText } from "@/lib/parseQuery";
import type {
  ParseQueryRequest,
  ParseQueryResponse,
  ParseQueryResult,
} from "@/types/api";

/**
 * The only module in the app that knows a network exists.
 *
 * Components call `parseSearchQuery` and get a `ParseQueryResult` back. They
 * never see a fetch, a status code or an AbortController. To point this at the
 * real AX1S backend, change `PARSE_QUERY_ENDPOINT` (or set
 * `NEXT_PUBLIC_AX1S_API_BASE`) — nothing in `src/components` has to change.
 */

const API_BASE = process.env.NEXT_PUBLIC_AX1S_API_BASE ?? "";
const PARSE_QUERY_ENDPOINT = `${API_BASE}/api/parse-query`;

/** A demo should never hang on a dead backend. Fall back fast instead. */
const REQUEST_TIMEOUT_MS = 2500;

function isParseQueryResponse(value: unknown): value is ParseQueryResponse {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<ParseQueryResponse>;
  return (
    typeof candidate.query === "string" &&
    typeof candidate.filters === "object" &&
    candidate.filters !== null &&
    Array.isArray(candidate.interpretations) &&
    typeof candidate.confidence === "number"
  );
}

/**
 * Parses a student's free-text search into structured filters.
 *
 * Tries the API first; falls back to the identical parser running locally if
 * the request fails, times out, or comes back in a shape we do not recognise.
 * The returned `source` field records which path ran, and the UI shows it —
 * a fallback is a thing the student is allowed to know about.
 */
export async function parseSearchQuery(
  request: ParseQueryRequest,
  options: { signal?: AbortSignal } = {},
): Promise<ParseQueryResult> {
  const localResult = (): ParseQueryResult => ({
    ...parseQueryText(request),
    source: "local",
  });

  // No point crossing the network for an empty box.
  if (!request.query.trim()) return localResult();

  const timeoutController = new AbortController();
  const timeout = setTimeout(() => timeoutController.abort(), REQUEST_TIMEOUT_MS);

  // Abort if either the caller cancels or we hit the timeout.
  const onCallerAbort = () => timeoutController.abort();
  options.signal?.addEventListener("abort", onCallerAbort);

  try {
    const response = await fetch(PARSE_QUERY_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: timeoutController.signal,
    });

    if (!response.ok) throw new Error(`parse-query responded ${response.status}`);

    const payload: unknown = await response.json();
    if (!isParseQueryResponse(payload)) {
      throw new Error("parse-query returned an unexpected shape");
    }

    return { ...payload, source: "api" };
  } catch {
    // Deliberately swallowed: every failure mode here has the same correct
    // answer, which is to parse locally and tell the UI that we did.
    return localResult();
  } finally {
    clearTimeout(timeout);
    options.signal?.removeEventListener("abort", onCallerAbort);
  }
}

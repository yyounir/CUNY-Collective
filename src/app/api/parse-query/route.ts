import { parseQueryText } from "@/lib/parseQuery";
import type { ParseQueryRequest } from "@/types/api";

/**
 * POST /api/parse-query
 *
 * Reference implementation of the natural-language search contract. It runs
 * the same deterministic parser the browser falls back to.
 *
 * In the full AX1S stack this handler is where the Python service or an Ollama
 * model would be called instead. Whatever produces the answer, the response
 * must satisfy `ParseQueryResponse` — the client validates the shape and falls
 * back to local parsing if it does not.
 */
export async function POST(request: Request) {
  let body: ParseQueryRequest;

  try {
    body = (await request.json()) as ParseQueryRequest;
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (typeof body?.query !== "string") {
    return Response.json({ error: "`query` must be a string." }, { status: 400 });
  }

  // Cheap guard against someone pasting a novel into the search bar.
  const query = body.query.slice(0, 500);

  return Response.json(parseQueryText({ ...body, query }));
}

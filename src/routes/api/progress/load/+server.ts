import { readProgress } from "#lib/server/progress.js";
import { isRecord, readJsonBody } from "#lib/server/http.js";
import { isCompleteCode, normalizeCode } from "#lib/code.js";
import type { RequestHandler } from "./$types";

export const POST: RequestHandler = async ({ request }) => {
  const parsed = await readJsonBody(request);
  if (parsed.error) return Response.json({ error: parsed.error }, { status: parsed.status ?? 400 });

  const code = normalizeCode(isRecord(parsed.body) ? parsed.body.code : "");
  if (!isCompleteCode(code)) {
    return Response.json({ error: "Vul een volledige code van 16 tekens in." }, { status: 400 });
  }

  try {
    const state = readProgress(code);
    if (!state) {
      return Response.json({ error: "Deze code is niet gevonden." }, { status: 404 });
    }
    return Response.json({ state });
  } catch {
    return Response.json({ error: "Kon de voortgang niet laden." }, { status: 500 });
  }
};

import { json } from "@sveltejs/kit";
import { readProgress } from "#lib/server/progress.js";
import { readJsonBody } from "#lib/server/http.js";
import { isCompleteCode, normalizeCode } from "#lib/code.js";

export async function POST({ request }) {
  const { body, error, status } = await readJsonBody(request);
  if (error) return json({ error }, { status });

  const code = normalizeCode(body?.code);
  if (!isCompleteCode(code)) {
    return json({ error: "Vul een volledige code van 16 tekens in." }, { status: 400 });
  }

  try {
    const state = readProgress(code);
    if (!state) {
      return json({ error: "Deze code is niet gevonden." }, { status: 404 });
    }
    return json({ state });
  } catch {
    return json({ error: "Kon de voortgang niet laden." }, { status: 500 });
  }
}

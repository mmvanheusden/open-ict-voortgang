import { createProgress, writeProgress } from "#lib/server/progress.js";
import { isRecord, readJsonBody } from "#lib/server/http.js";
import { isCompleteCode } from "#lib/code.js";
import type { RequestHandler } from "./$types";

export const POST: RequestHandler = async ({ request }) => {
  const parsed = await readJsonBody(request);
  if (parsed.error) return Response.json({ error: parsed.error }, { status: parsed.status ?? 400 });
  if (!isRecord(parsed.body) || !parsed.body.state) {
    return Response.json({ error: "Geen voortgang meegestuurd." }, { status: 400 });
  }

  try {
    const code = createProgress(parsed.body.state);
    return Response.json({ code });
  } catch {
    return Response.json({ error: "Kon de voortgang niet opslaan." }, { status: 500 });
  }
};

export const PUT: RequestHandler = async ({ request }) => {
  const parsed = await readJsonBody(request);
  if (parsed.error) return Response.json({ error: parsed.error }, { status: parsed.status ?? 400 });
  if (!isRecord(parsed.body) || !parsed.body.state) {
    return Response.json({ error: "Geen voortgang meegestuurd." }, { status: 400 });
  }
  if (typeof parsed.body.code !== "string" || !isCompleteCode(parsed.body.code)) {
    return Response.json({ error: "Ongeldige code." }, { status: 400 });
  }

  try {
    if (!writeProgress(parsed.body.code, parsed.body.state)) {
      return Response.json({ error: "Deze code bestaat niet (meer)." }, { status: 404 });
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Kon de voortgang niet opslaan." }, { status: 500 });
  }
};

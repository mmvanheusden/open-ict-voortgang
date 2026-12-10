import { json } from "@sveltejs/kit";
import { createProgress, writeProgress } from "#lib/server/progress.js";
import { readJsonBody } from "#lib/server/http.js";
import { isCompleteCode } from "#lib/code.js";

export async function POST({ request }) {
  const { body, error, status } = await readJsonBody(request);
  if (error) return json({ error }, { status });
  if (!body || typeof body !== "object" || !body.state) {
    return json({ error: "Geen voortgang meegestuurd." }, { status: 400 });
  }

  try {
    const code = createProgress(body.state);
    return json({ code });
  } catch {
    return json({ error: "Kon de voortgang niet opslaan." }, { status: 500 });
  }
}

export async function PUT({ request }) {
  const { body, error, status } = await readJsonBody(request);
  if (error) return json({ error }, { status });
  if (!body || typeof body !== "object" || !body.state) {
    return json({ error: "Geen voortgang meegestuurd." }, { status: 400 });
  }
  if (typeof body.code !== "string" || !isCompleteCode(body.code)) {
    return json({ error: "Ongeldige code." }, { status: 400 });
  }

  try {
    if (!writeProgress(body.code, body.state)) {
      return json({ error: "Deze code bestaat niet (meer)." }, { status: 404 });
    }
    return json({ ok: true });
  } catch {
    return json({ error: "Kon de voortgang niet opslaan." }, { status: 500 });
  }
}

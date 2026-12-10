export const MAX_BODY_BYTES = 1_000_000;

export async function readJsonBody(request) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_BODY_BYTES) return { error: "Aanvraag is te groot.", status: 413 };

  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return { error: "Aanvraag is te groot.", status: 413 };
  if (!text) return { error: "Lege aanvraag.", status: 400 };

  try {
    return { body: JSON.parse(text) };
  } catch {
    return { error: "Ongeldige aanvraag.", status: 400 };
  }
}

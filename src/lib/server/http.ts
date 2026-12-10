export const MAX_BODY_BYTES = 1_000_000;

export interface JsonBodyResult {
  body?: unknown;
  error?: string;
  status?: number;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export async function readJsonBody(request: Request): Promise<JsonBodyResult> {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_BODY_BYTES) return { error: "Aanvraag is te groot.", status: 413 };

  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return { error: "Aanvraag is te groot.", status: 413 };
  if (!text) return { error: "Lege aanvraag.", status: 400 };

  try {
    return { body: JSON.parse(text) as unknown };
  } catch {
    return { error: "Ongeldige aanvraag.", status: 400 };
  }
}

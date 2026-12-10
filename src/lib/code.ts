/* Toegangscodes: 16 tekens uit een alfabet zonder makkelijk te verwarren tekens.
   De code werkt als wachtwoord; de server bewaart alleen een hash. */

export const CODE_LENGTH = 16;
export const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function normalizeCode(value: unknown): string {
  return String(value ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function formatCode(value: unknown): string {
  const code = normalizeCode(value);
  const groups = code.match(/.{1,4}/g);
  return groups ? groups.join("-") : "";
}

export function isCompleteCode(value: unknown): boolean {
  const code = normalizeCode(value);
  return code.length === CODE_LENGTH
    && [...code].every((character) => CODE_ALPHABET.includes(character));
}

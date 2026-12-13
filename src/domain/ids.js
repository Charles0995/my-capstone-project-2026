import { randomBytes, randomUUID } from "node:crypto";

const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function newId() {
  return randomUUID();
}

export function newReference(length = 8) {
  let result = "";

  while (result.length < length) {
    const bytes = randomBytes(length);

    for (const byte of bytes) {
      result += REFERENCE_ALPHABET[byte % REFERENCE_ALPHABET.length];

      if (result.length === length) {
        break;
      }
    }
  }

  return result;
}
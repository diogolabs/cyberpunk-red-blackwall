const LOOKUP_BASEURL =
  "https://firestore.googleapis.com/v1/projects/cyberpunk-red-companion-dae35/databases/(default)/documents/code_to_character/";
const DATA_BASEURL =
  "https://firestore.googleapis.com/v1/projects/cyberpunk-red-companion-dae35/databases/(default)/documents/character_export/";

export const EXPORT_CODE_REGEX = /^[A-Z0-9]{6}$/;

/**
 * Recursively unwrap Firestore REST typed value envelopes into plain JS values.
 *
 * @param {object|Array} data
 * @returns {object|Array}
 */
export function parseFirebase(data) {
  if (!data || typeof data !== "object") return data;
  const isArray = Array.isArray(data);
  const keys = isArray ? data.map((_, i) => i) : Object.keys(data);
  return keys.reduce(
    (acc, key) => {
      const value = data[key];
      if (!value || typeof value !== "object") return acc;
      if ("stringValue" in value) {
        acc[key] = value.stringValue;
      } else if ("booleanValue" in value) {
        acc[key] = value.booleanValue;
      } else if ("integerValue" in value) {
        acc[key] = Number.parseInt(value.integerValue, 10);
      } else if ("floatValue" in value) {
        acc[key] = Number.parseFloat(value.floatValue);
      } else if ("arrayValue" in value) {
        acc[key] = value.arrayValue.values
          ? parseFirebase(value.arrayValue.values)
          : [];
      } else if ("mapValue" in value) {
        acc[key] = value.mapValue.fields
          ? parseFirebase(value.mapValue.fields)
          : {};
      }
      return acc;
    },
    isArray ? [] : {},
  );
}

/**
 * Fetch and parse a character export from cyberpunkred.com's Firestore endpoint.
 *
 * @param {string} rawCode - 6-character export code
 * @param {Function} [fetchImpl=fetch] - Injectable fetch implementation for testing
 * @returns {Promise<object>}
 */
export async function fetchCharacterByCode(rawCode, fetchImpl = fetch) {
  const code = String(rawCode ?? "")
    .trim()
    .toUpperCase();
  if (!EXPORT_CODE_REGEX.test(code)) {
    throw new Error(
      "Invalid export code format (expected 6 alphanumeric characters).",
    );
  }

  const lookupResponse = await fetchImpl(LOOKUP_BASEURL + code);
  const lookupData = await lookupResponse.json();
  if (lookupData.error) {
    throw new Error(
      lookupData.error.message || "Character export code not found.",
    );
  }

  const characterId = lookupData.fields?.character_uuid?.stringValue;
  if (!characterId) {
    throw new Error(`Export code '${code}' did not return a character UUID.`);
  }

  const characterResponse = await fetchImpl(DATA_BASEURL + characterId);
  const characterData = await characterResponse.json();
  if (characterData.error) {
    throw new Error(
      characterData.error.message ||
        "Failed to retrieve character export data.",
    );
  }
  if (!characterData.fields) {
    throw new Error("Character export response was empty.");
  }

  const parsed = parseFirebase(characterData.fields);
  parsed.code_to_character ??= code;
  return parsed;
}

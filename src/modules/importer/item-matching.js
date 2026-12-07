const MULTI_WORD_AMMO_QUALIFIERS = ["Armor Piercing", "Improved Smart"];
const SINGULAR_CLOTHING_TYPES = ["Hat", "Top"];
const CAMELCASE_FIXES = [
  "Sov Oil",
  "Kill Strom",
  "Mod Fire",
  "Gun Mart",
  "Mecha Man",
  "Ameri Car",
  "Econo Compact",
  "K Tech",
  "Venture Ware",
  "Slam Dance",
];
const MULTI_WORD_BRANDS = [
  "constitution arms",
  "tsunami arms",
  "kang tao",
  "midnight arms",
  "malorian arms",
  "budget arms",
];
const CEMK_NAME_ALIASES = {
  "neuroport deck port": "Neuroport Cyberdeck Port",
  "neuroport cyberdeck": "Neuroport Cyberdeck Port",
  "ex disk": "EX-Disk",
  "davids sandevistan": "Experimental Sandevistan",
  "david's sandevistan": "Experimental Sandevistan",
  immunoblocker: "Immunoblockers",
  "power weapon rebuild": "Power Rebuild",
  "smart weapon rebuild": "Smart Rebuild",
  "tech weapon rebuild": "Tech Rebuild",
};

const MULTI_WORD_REMOVE_BRAND_REGEX = new RegExp(
  `^(${MULTI_WORD_BRANDS.join("|")}) `,
  "i",
);
const SINGULAR_CLOTHING_FIX_REGEX = new RegExp(
  `(${SINGULAR_CLOTHING_TYPES.join("|")})s`,
  "i",
);
const CAMELCASE_FIX_REGEX = new RegExp(`(${CAMELCASE_FIXES.join("|")})`, "gi");

const ITEM_TYPE_MAP = {
  clothing: "clothing",
  armor: "armor",
  gear: "gear",
  program: "program",
  weapon: "weapon",
  ammunition: "ammo",
  ammo: "ammo",
  cyberware: "cyberware",
  vehicle: "vehicle",
};

/**
 * Convert Companion V2 camelCase item type identifier into a display name.
 *
 * @param {object} item
 * @returns {string}
 */
export function extractItemName(item) {
  let itemName = String(item?.type ?? "")
    .replace(/([A-Z0-9])(?=[a-z0-9])/g, " $1")
    .trim();
  if (itemName === "SelfICE") {
    return "Self-ICE";
  }
  for (const fix of itemName.matchAll(CAMELCASE_FIX_REGEX)) {
    itemName = itemName.replace(fix[0], fix[0].replace(" ", ""));
  }
  if (item.quality && !item.description && item.quality !== "Standard") {
    itemName += ` (${item.quality})`;
  }
  return itemName;
}

/**
 * Normalize Companion item names to match Foundry CPR compendium naming conventions.
 *
 * @param {string} itemName
 * @param {string} itemType
 * @returns {string}
 */
export function normalizeItemName(itemName, itemType) {
  let normalized = String(itemName ?? "").trim();
  const alias = CEMK_NAME_ALIASES[normalized.toLowerCase()];
  if (alias) {
    return alias;
  }
  if (itemType === "clothing") {
    normalized = normalized.replace(SINGULAR_CLOTHING_FIX_REGEX, "$1");
  }
  if (itemType === "weapon" && normalized.endsWith(" Weapon")) {
    if (!normalized.includes("Hurricane Assault")) {
      normalized = normalized.slice(0, -7);
    }
  }
  if (itemType === "armor") {
    if (normalized === "Bodyweight Suit Body") {
      return "Bodyweight Suit";
    }
    normalized = normalized.replace(/ Helmet$/, " (Head)");
  }
  return normalized;
}

/**
 * Move an ammo qualifier prefix to a parenthesized suffix.
 *
 * @param {string} name
 * @returns {string}
 */
export function normalizeAmmunitionQualifier(name) {
  for (const qualifier of MULTI_WORD_AMMO_QUALIFIERS) {
    if (name.startsWith(`${qualifier} `)) {
      return `${name.slice(qualifier.length + 1)} (${qualifier})`;
    }
  }
  const words = name.split(" ");
  if (words.length < 2) return name;
  return `${words.slice(1).join(" ")} (${words[0]})`;
}

/**
 * Strip the leading brand name from an item name to attempt generic fallback matching.
 *
 * @param {string} normalized
 * @returns {string}
 */
export function removeBrand(normalized) {
  if (MULTI_WORD_REMOVE_BRAND_REGEX.test(normalized)) {
    return normalized.replace(MULTI_WORD_REMOVE_BRAND_REGEX, "");
  }
  return normalized.split(" ").slice(1).join(" ");
}

/**
 * Case- and hyphen-insensitive exact name comparison with armor location normalization.
 *
 * @param {string} candidateName
 * @param {string} targetName
 * @param {string} itemType
 * @returns {boolean}
 */
export function isExactMatch(candidateName, targetName, itemType) {
  const resultName = String(candidateName ?? "")
    .toLowerCase()
    .replaceAll("-", " ");
  const itemName = String(targetName ?? "")
    .toLowerCase()
    .replaceAll("-", " ");
  if (itemType === "armor" && resultName !== itemName) {
    const normalizedArmor = itemName.replace(/ (armor|body)$/i, " (body)");
    return resultName === normalizedArmor;
  }
  return resultName === itemName;
}

/**
 * Map Companion item category names to Foundry Item document types.
 *
 * @param {string} itemType
 * @returns {string}
 */
export function mapCompanionType(itemType) {
  return ITEM_TYPE_MAP[itemType] ?? itemType;
}

/**
 * Score and filter browser index entries for interactive search or automatic resolution.
 *
 * @param {Array<object>} entries
 * @param {string} query
 * @param {string} [preferredType]
 * @returns {Array<object>}
 */
export function searchIndexEntries(entries, query, preferredType) {
  const q = String(query ?? "")
    .trim()
    .toLowerCase()
    .replaceAll("-", " ");
  if (!q) {
    return entries
      .filter((e) => !preferredType || e.type === preferredType)
      .slice(0, 60);
  }
  const tokens = q.split(/\s+/).filter(Boolean);
  const scored = [];
  for (const entry of entries) {
    const hay = String(entry.name ?? "")
      .toLowerCase()
      .replaceAll("-", " ");
    if (!tokens.every((tok) => hay.includes(tok))) continue;
    let score = 0;
    if (hay === q) score += 100;
    else if (hay.startsWith(q)) score += 60;
    else score += 20;
    if (preferredType && entry.type === preferredType) score += 30;
    if (entry.source === "world") score += 5;
    scored.push({ entry, score });
  }
  scored.sort(
    (a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name),
  );
  return scored.map((s) => s.entry);
}

/**
 * Attempt deterministic automatic matching against the native item index.
 *
 * @param {Array<object>} entries
 * @param {string} itemName
 * @param {string} itemType
 * @param {boolean} [alreadyUnbranded=false]
 * @returns {object|null}
 */
export function resolveExactEntry(
  entries,
  itemName,
  itemType,
  alreadyUnbranded = false,
) {
  const normalized = normalizeItemName(itemName, itemType);
  const foundryType = mapCompanionType(itemType);

  const exactMatches = entries.filter((entry) =>
    isExactMatch(entry.name, normalized, itemType),
  );

  if (exactMatches.length === 1) {
    return exactMatches[0];
  }
  if (exactMatches.length > 1) {
    const typeMatches = exactMatches.filter((e) => e.type === foundryType);
    if (typeMatches.length === 1) return typeMatches[0];
    const worldMatches = (
      typeMatches.length ? typeMatches : exactMatches
    ).filter((e) => e.source === "world");
    if (worldMatches.length === 1) return worldMatches[0];
    if (typeMatches.length > 0) return typeMatches[0];
  }

  if (alreadyUnbranded) return null;

  if (itemType === "ammunition" && !normalized.includes("(")) {
    const qualified = normalizeAmmunitionQualifier(normalized);
    if (qualified !== normalized) {
      const ammoMatch = resolveExactEntry(entries, qualified, itemType, false);
      if (ammoMatch) return ammoMatch;
    }
  }

  const unbranded = removeBrand(normalized);
  if (unbranded && unbranded !== normalized) {
    return resolveExactEntry(entries, unbranded, itemType, true);
  }

  return null;
}

import CPR from "../system/config.js";

/**
 * Safely read a world setting with a fallback when running in Foundry-light unit tests
 * or before settings have been registered.
 *
 * @param {string} key
 * @param {*} fallback
 * @returns {*}
 */
function readSetting(key, fallback) {
  try {
    const value = globalThis.game?.settings?.get?.(CPR.systemId, key);
    return value === undefined ? fallback : value;
  } catch {
    return fallback;
  }
}

/**
 * Pure helper describing 2070s CEMK Role Tweaks (CEMK Rule Book, p. 25) for a given role & rank.
 *
 * @param {string} roleSlug - normalized role identifier (e.g. "fixer", "netrunner", "nomad")
 * @param {number} rank - main role ability rank (1..10)
 * @returns {{ sourcing: string|null, notes: string[] }}
 */
export function getRole2070sTweaks(roleSlug, rank) {
  const r = Number(rank) || 0;
  const slug = String(roleSlug ?? "")
    .trim()
    .toLowerCase();
  const notes = [];
  let sourcing = null;

  switch (slug) {
    case "fixer":
      if (r >= 9) sourcing = "superLuxury";
      else if (r >= 7) sourcing = "luxury";
      else if (r >= 4) sourcing = "veryExpensive";
      else if (r >= 1) sourcing = "expensive";
      if (sourcing) {
        notes.push("CPR.cemk.roleTweaks.fixer");
      }
      break;
    case "exec":
    case "media":
    case "rockerboy":
      if (r >= 4) {
        sourcing = "expensive";
        notes.push("CPR.cemk.roleTweaks.expensiveAt4");
      }
      break;
    case "lawman":
      if (r >= 4) {
        sourcing = "expensive";
        notes.push("CPR.cemk.roleTweaks.lawman");
      }
      break;
    case "nomad":
      if (r >= 1) {
        sourcing = "vehicles";
        notes.push("CPR.cemk.roleTweaks.nomad");
      }
      break;
    case "netrunner":
      if (r >= 1) notes.push("CPR.cemk.roleTweaks.netrunnerQuickhacks");
      if (r >= 1) notes.push("CPR.cemk.roleTweaks.netrunnerScanner");
      if (r >= 3) notes.push("CPR.cemk.roleTweaks.netrunnerFirewallBypass");
      break;
    default:
      break;
  }

  return { sourcing, notes };
}

/**
 * Compute Expanded Availability (2070s direct corporate purchase) price — double market cost
 * (CEMK Rule Book, p. 26).
 *
 * @param {number} marketPrice
 * @returns {number}
 */
export function getExpandedAvailabilityPrice(marketPrice) {
  const num = Number(marketPrice);
  return Number.isFinite(num) && num > 0 ? Math.round(num * 2) : 0;
}

/**
 * Central feature-flag accessor for CEMK (2070s) ruleset toggles.
 */
export default class CEMKRules {
  static getEra() {
    return readSetting("campaignEra", "2045") === "2070s" ? "2070s" : "2045";
  }

  static is2070s() {
    return this.getEra() === "2070s";
  }

  static isNeuroportEnabled() {
    return Boolean(readSetting("cemkNeuroport", false));
  }

  static isFirearmsEnabled() {
    return Boolean(readSetting("cemkFirearms", false));
  }

  static isQuickhackingEnabled() {
    return Boolean(readSetting("cemkQuickhacking", false));
  }

  static isHumanityRulesEnabled() {
    return Boolean(readSetting("cemkHumanityRules", false));
  }

  static isRoleTweaksEnabled() {
    return Boolean(readSetting("cemkRoleTweaks", false));
  }

  static getRole2070sTweaks = getRole2070sTweaks;

  static getExpandedAvailabilityPrice = getExpandedAvailabilityPrice;
}

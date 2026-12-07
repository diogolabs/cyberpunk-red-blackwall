import FoundryCompat from "../utils/foundry-compat.js";

/**
 * Pure mechanical helpers for CEMK (2070s) cyberware and Immunoblockers:
 *  - Neuroport presence, 2070s prerequisite checks, and CharGen 0 Max Humanity exemption
 *  - Self-ICE count (max 3) & Passwall DV calculation (DV 6 / 8 / 10)
 *  - Neuroport Cyberdeck Port & Ex-Disk range / NET action helpers
 *  - Berserk Implant ActiveEffect builder (ignores Seriously & Mortally Wounded penalties)
 *  - David's Experimental Sandevistan (2d6 HL, negative Humanity -> direct HP damage)
 *  - Immunoblockers Humanity restoration capped at Max Humanity
 */

const MAX_SELF_ICE = 3;

function normalizeName(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function getInstalledCyberware(actor) {
  return (actor?.itemTypes?.cyberware ?? []).filter(
    (cw) => cw?.system?.isInstalled || cw?.system?.isInstalledInActor,
  );
}

/**
 * Whether an actor has a Neuroport installed.
 *
 * @param {object} actor
 * @returns {boolean}
 */
export function hasNeuroport(actor) {
  return getInstalledCyberware(actor).some(
    (cw) =>
      cw.system?.cemkArchetype === "neuroport" ||
      normalizeName(cw.name).includes("neuroport"),
  );
}

/**
 * Whether an actor has a Neuroport Cyberdeck Port installed.
 *
 * @param {object} actor
 * @returns {boolean}
 */
export function hasNeuroportCyberdeckPort(actor) {
  return getInstalledCyberware(actor).some(
    (cw) =>
      cw.system?.cemkArchetype === "neuroportDeckPort" ||
      normalizeName(cw.name).includes("neuroportcyberdeckport"),
  );
}

/**
 * Count installed Self-ICE units (capped at 3) and derive Passwall count & Breach DV.
 * CEMK p. 16, 36: 1 Self-ICE -> DV 6, 2 -> DV 8, 3 -> DV 10.
 *
 * @param {object} actor
 * @returns {{ count: number, passwalls: number, passwallDv: number }}
 */
export function getSelfIceSecurity(actor) {
  const rawCount = getInstalledCyberware(actor).filter(
    (cw) =>
      cw.system?.cemkArchetype === "selfIce" ||
      normalizeName(cw.name) === "selfice",
  ).length;
  const count = Math.min(MAX_SELF_ICE, rawCount);
  const passwallDv = count > 0 ? 4 + count * 2 : 0;
  return { count, passwalls: count, passwallDv };
}

/**
 * Count installed Ex-Disks on an actor. Two or more grant +1 NET Action while
 * directly connected via Personal Link (CEMK p. 35).
 *
 * @param {object} actor
 * @returns {{ count: number, bonusDirectNetActions: number }}
 */
export function getExDiskSummary(actor) {
  const count = getInstalledCyberware(actor).filter(
    (cw) =>
      cw.system?.cemkArchetype === "exDisk" ||
      normalizeName(cw.name) === "exdisk",
  ).length;
  return {
    count,
    bonusDirectNetActions: count >= 2 ? 1 : 0,
  };
}

/**
 * Compute maximum Quickhacking range in meters/yards (CEMK p. 26–27, 36):
 *  - Direct Connection: 2 m/yds
 *  - Neuroport Cyberdeck Port: 50 m/yds
 *  - External Cyberdeck: 6 m/yds (8 m/yds with Range Upgrade)
 *
 * @param {object} actor
 * @param {object} [options]
 * @param {boolean} [options.directConnection=false]
 * @param {boolean} [options.hasRangeUpgrade=false]
 * @returns {number}
 */
export function getQuickhackRangeMeters(
  actor,
  { directConnection = false, hasRangeUpgrade = false } = {},
) {
  if (directConnection) return 2;
  if (hasNeuroportCyberdeckPort(actor)) return 50;
  return hasRangeUpgrade ? 8 : 6;
}

/**
 * Validate 2070s CEMK cyberware installation prerequisites & limits.
 *
 * @param {object} actor
 * @param {object} candidate
 * @param {object} [options]
 * @param {boolean} [options.enforceNeuroport=false]
 * @returns {{ ok: boolean, warnOnly?: boolean, reasonKey?: string }}
 */
export function validateCyberware2070sInstall(
  actor,
  candidate,
  { enforceNeuroport = false } = {},
) {
  const archetype = candidate?.system?.cemkArchetype ?? "";
  const nameNorm = normalizeName(candidate?.name);

  if (archetype === "selfIce" || nameNorm === "selfice") {
    const { count } = getSelfIceSecurity(actor);
    if (count >= MAX_SELF_ICE) {
      return { ok: false, reasonKey: "CPR.cemk.cyberware.error.maxSelfIce" };
    }
  }

  if (
    archetype === "neuroportDeckPort" ||
    nameNorm.includes("neuroportcyberdeckport")
  ) {
    if (!hasNeuroport(actor)) {
      return {
        ok: false,
        reasonKey: "CPR.cemk.cyberware.error.requiresNeuroport",
      };
    }
    if (hasNeuroportCyberdeckPort(actor)) {
      return {
        ok: false,
        reasonKey: "CPR.cemk.cyberware.error.maxNeuroportDeckPort",
      };
    }
  }

  if (archetype === "exDisk" || nameNorm === "exdisk") {
    if (!hasNeuroportCyberdeckPort(actor)) {
      return {
        ok: false,
        reasonKey: "CPR.cemk.cyberware.error.requiresNeuroportDeckPort",
      };
    }
  }

  const isNeuroportItem =
    archetype === "neuroport" || nameNorm.includes("neuroport");
  const isMedicalGrade =
    nameNorm.includes("medicalgrade") ||
    Number(candidate?.system?.humanityLoss?.static ?? 0) === 0;

  if (
    enforceNeuroport &&
    !isNeuroportItem &&
    !isMedicalGrade &&
    !hasNeuroport(actor)
  ) {
    return {
      ok: true,
      warnOnly: true,
      reasonKey: "CPR.cemk.cyberware.warn.neuroportRequired2070s",
    };
  }

  return { ok: true };
}

/**
 * Evaluate David's Experimental Sandevistan activation (CEMK p. 34):
 *  - Always inflicts `hlRolled` (2d6) Humanity Loss.
 *  - If the user already had negative Humanity on activation, they ALSO suffer
 *    direct HP damage equal to `hlRolled` (bypasses armor, no ablation).
 *  - Reaching negative Humanity triggers Extreme Cyberpsychosis.
 *
 * @param {number} currentHumanity
 * @param {number} hlRolled
 * @returns {{ newHumanity: number, directHpDamage: number, triggersExtremeCyberpsychosis: boolean }}
 */
export function computeExperimentalSandevistanEffects(
  currentHumanity,
  hlRolled,
) {
  const current = Number(currentHumanity) || 0;
  const loss = Math.max(0, Number(hlRolled) || 0);
  const newHumanity = current - loss;
  const directHpDamage = current < 0 ? loss : 0;
  return {
    newHumanity,
    directHpDamage,
    triggersExtremeCyberpsychosis: newHumanity < 0,
  };
}

/**
 * Compute Immunoblockers primary Humanity restoration (CEMK p. 30), capped at
 * Maximum Humanity allowed via therapy.
 *
 * @param {number} currentHumanity
 * @param {number} maxHumanity
 * @param {number} rolledRestore
 * @returns {{ newHumanity: number, actualGain: number }}
 */
export function computeImmunoblockersRestore(
  currentHumanity,
  maxHumanity,
  rolledRestore,
) {
  const current = Number(currentHumanity) || 0;
  const max = Number(maxHumanity) || 0;
  const roll = Math.max(0, Number(rolledRestore) || 0);
  const newHumanity = Math.min(max, current + roll);
  return {
    newHumanity,
    actualGain: Math.max(0, newHumanity - current),
  };
}

/**
 * Build a Foundry v13/v14-compatible ActiveEffect document payload for an active
 * Berserk Implant (20 rounds / 60s, suppresses Seriously & Mortally Wounded
 * check penalties while preserving Death Saves).
 *
 * @param {string} [origin=""]
 * @returns {object}
 */
export function buildBerserkEffectData(origin = "") {
  const addMode = FoundryCompat.getAddChangeMode();
  const changes = [
    {
      key: "bonuses.hasPainSuppression",
      mode: addMode,
      value: "1",
    },
    {
      key: "bonuses.ignoreMortallyWoundedPenalty",
      mode: addMode,
      value: "1",
    },
  ];
  const base = {
    name: "Berserk Implant (Active)",
    img: "systems/cyberpunk-red-blackwall/icons/compendium/cyberware/pain_editor.svg",
    origin,
    disabled: false,
    duration: {
      rounds: 20,
      seconds: 60,
    },
  };
  if (FoundryCompat.isV14()) {
    base.system = { changes };
  } else {
    base.changes = changes;
  }
  return base;
}

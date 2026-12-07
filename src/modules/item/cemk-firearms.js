/**
 * Pure mechanical helpers for CEMK (2070s) firearms:
 *  - Power Weapons & Power Rebuild (+5 Critical Injury bonus damage, Ricochet -4)
 *  - Smart Weapons, Smart Rebuild & Improved Smart Ammunition (+1 attack, 14 + 1d10 reroll)
 *  - Tech Weapons & Tech Rebuild (Charge to ignore 50% SP and pierce Thin/Thick Cover)
 *  - Exotic multi-round burst consumption & recoil critical-injury checks
 *
 * Kept Foundry-light so every rule can be verified directly in Vitest.
 */

const VALID_FIREARM_TYPES = new Set(["power", "smart", "tech"]);
const TECH_INCOMPATIBLE_WEAPON_TYPES = new Set([
  "grenadeLauncher",
  "rocketLauncher",
]);

/**
 * Normalize a string for loose name matching (lowercased alphanumerics).
 *
 * @param {string} value
 * @returns {string}
 */
function normalizeName(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/**
 * Determine a weapon's effective 2070s firearm type (`"power"`, `"smart"`, `"tech"`, or `""`)
 * considering both its native `system.firearmType` and any installed Rebuild upgrade.
 *
 * @param {object} weapon
 * @param {Array<object>} [installedUpgrades]
 * @returns {""|"power"|"smart"|"tech"}
 */
export function resolveFirearmType(weapon, installedUpgrades) {
  const upgrades = Array.isArray(installedUpgrades)
    ? installedUpgrades
    : (weapon?.system?.installedUpgrades ?? []);

  for (const upgrade of upgrades) {
    const rebuild = upgrade?.system?.rebuildType;
    if (VALID_FIREARM_TYPES.has(rebuild)) {
      return rebuild;
    }
  }

  const nativeType = weapon?.system?.firearmType ?? "";
  return VALID_FIREARM_TYPES.has(nativeType) ? nativeType : "";
}

/**
 * Validate whether an itemUpgrade can be installed on a target weapon under CEMK Rebuild rules:
 *  - Only one Rebuild can be installed on a single weapon.
 *  - Smart Rebuild cannot be combined with a Smartgun Link.
 *  - Tech Rebuild cannot be installed on Grenade Launchers or Rocket Launchers.
 *
 * @param {object} targetWeapon
 * @param {object} candidateUpgrade
 * @param {Array<object>} [existingUpgrades]
 * @returns {{ ok: boolean, reasonKey?: string }}
 */
export function validateRebuildInstall(
  targetWeapon,
  candidateUpgrade,
  existingUpgrades,
) {
  if (
    !targetWeapon ||
    targetWeapon.type !== "weapon" ||
    candidateUpgrade?.type !== "itemUpgrade"
  ) {
    return { ok: true };
  }

  const upgrades = Array.isArray(existingUpgrades)
    ? existingUpgrades
    : (targetWeapon.system?.installedUpgrades ?? []);

  const candidateRebuild = candidateUpgrade.system?.rebuildType ?? "";
  const candidateName = normalizeName(candidateUpgrade.name);
  const isCandidateSmartgunLink = candidateName.includes("smartgunlink");

  const existingRebuild =
    upgrades.find((u) => VALID_FIREARM_TYPES.has(u?.system?.rebuildType))
      ?.system?.rebuildType ??
    (VALID_FIREARM_TYPES.has(targetWeapon.system?.firearmType)
      ? targetWeapon.system.firearmType
      : "");

  const hasExistingSmartgunLink = upgrades.some((u) =>
    normalizeName(u?.name).includes("smartgunlink"),
  );

  if (VALID_FIREARM_TYPES.has(candidateRebuild)) {
    if (existingRebuild) {
      return { ok: false, reasonKey: "CPR.cemk.firearms.error.oneRebuildOnly" };
    }
    if (candidateRebuild === "smart" && hasExistingSmartgunLink) {
      return {
        ok: false,
        reasonKey: "CPR.cemk.firearms.error.smartRebuildSmartgunLink",
      };
    }
    if (
      candidateRebuild === "tech" &&
      TECH_INCOMPATIBLE_WEAPON_TYPES.has(targetWeapon.system?.weaponType)
    ) {
      return {
        ok: false,
        reasonKey: "CPR.cemk.firearms.error.techRebuildExplosive",
      };
    }
  }

  if (isCandidateSmartgunLink && existingRebuild === "smart") {
    return {
      ok: false,
      reasonKey: "CPR.cemk.firearms.error.smartRebuildSmartgunLink",
    };
  }

  return { ok: true };
}

/**
 * Calculate the Critical Injury bonus damage for a weapon attack.
 * Power Weapons add +5 bonus damage on Critical Injuries (total +10 vs RAW +5).
 *
 * @param {number} baseBonus
 * @param {""|"power"|"smart"|"tech"} firearmType
 * @param {number} [upgradeBonus=0]
 * @returns {number}
 */
export function computePowerCritBonus(
  baseBonus,
  firearmType,
  upgradeBonus = 0,
) {
  const base = Number.isFinite(Number(baseBonus)) ? Number(baseBonus) : 5;
  const extra = Number.isFinite(Number(upgradeBonus))
    ? Number(upgradeBonus)
    : 0;
  const powerBonus = firearmType === "power" ? 5 : 0;
  return base + powerBonus + extra;
}

/**
 * Power Weapon Ricochet penalty (CEMK p. 8):
 *  - Standard ricochet shot incurs -4 to the Attack Check.
 *  - Aimed Shot ignores the -4 ricochet penalty (only Aimed Shot -8 applies).
 *
 * @param {boolean} isRicochet
 * @param {boolean} isAimed
 * @returns {number}
 */
export function computeRicochetPenalty(isRicochet, isAimed) {
  if (!isRicochet || isAimed) return 0;
  return -4;
}

/**
 * Resolve charged Tech Weapon effects (CEMK p. 8, 31, 33–34):
 *  - Ignores half of the target's SP (50%, rounded up).
 *  - Fires through Thin Cover (and Thick Cover for weapons like Nekomata).
 *  - ROF becomes 1 while charged unless `chargePersistsTurn` (e.g. M-76e Omaha).
 *
 * @param {object} weapon
 * @param {boolean} [isCharged]
 * @returns {{ active: boolean, ignoreArmorPercent: number, throughThinCover: boolean, throughThickCover: boolean, effectiveRof: number }}
 */
export function computeTechChargeEffects(weapon, isCharged) {
  const sys = weapon?.system ?? {};
  const firearmType = resolveFirearmType(weapon);
  const charged =
    typeof isCharged === "boolean" ? isCharged : Boolean(sys.isCharged);
  const baseIgnore = Number(sys.ignoreArmorPercent) || 0;
  const baseRof = Number(sys.rof) || 1;

  if (firearmType !== "tech" || !charged) {
    return {
      active: false,
      ignoreArmorPercent: baseIgnore,
      throughThinCover: false,
      throughThickCover: false,
      effectiveRof: baseRof,
    };
  }

  return {
    active: true,
    ignoreArmorPercent: Math.max(baseIgnore, 50),
    throughThinCover: true,
    throughThickCover: Boolean(sys.chargeThroughThickCover),
    effectiveRof: sys.chargePersistsTurn ? baseRof : 1,
  };
}

/**
 * Compute Single Shot ammunition consumption & damage fallback for CEMK multi-round
 * weapons (Yukimura, Masamune, Shingen, L-69 Zhuo, charged M-76e Omaha).
 *
 * @param {object} weapon
 * @param {number} [loadedCount]
 * @param {object} [options]
 * @param {boolean} [options.isAimed=false]
 * @returns {{ canFire: boolean, consumed: number, useLowAmmoDamage: boolean, effectiveDamage: string }}
 */
export function resolveSingleShotAmmo(
  weapon,
  loadedCount,
  { isAimed = false } = {},
) {
  const sys = weapon?.system ?? {};
  const available =
    typeof loadedCount === "number"
      ? loadedCount
      : Number(sys.magazine?.value ?? 0);

  let required = Math.max(1, Number(sys.ammoPerShot) || 1);
  // M-76e Omaha consumes up to 3 rounds per attack while charged.
  if (sys.isCharged && sys.chargePersistsTurn && required < 3) {
    required = 3;
  }

  const baseDamage =
    isAimed && sys.aimedShotDamage ? sys.aimedShotDamage : (sys.damage ?? "");

  if (available <= 0) {
    return {
      canFire: false,
      consumed: required,
      useLowAmmoDamage: false,
      effectiveDamage: baseDamage,
    };
  }

  if (available < required) {
    if (sys.requireFullBurst) {
      return {
        canFire: false,
        consumed: required,
        useLowAmmoDamage: false,
        effectiveDamage: baseDamage,
      };
    }
    return {
      canFire: true,
      consumed: available,
      useLowAmmoDamage: Boolean(sys.lowAmmoDamage),
      effectiveDamage: sys.lowAmmoDamage || baseDamage,
    };
  }

  return {
    canFire: true,
    consumed: required,
    useLowAmmoDamage: false,
    effectiveDamage: baseDamage,
  };
}

/**
 * Whether an actor has a compatible Smartgun interface installed:
 * Neuroport (includes Personal Link), Interface Plugs, or Subdermal Grip.
 *
 * @param {object} actor
 * @returns {boolean}
 */
export function hasSmartgunInterface(actor) {
  const cyberware = actor?.itemTypes?.cyberware ?? [];
  return cyberware.some((cw) => {
    if (!cw?.system?.isInstalled) return false;
    if (cw.system.cemkArchetype === "neuroport") return true;
    const name = normalizeName(cw.name);
    return (
      name.includes("neuroport") ||
      name.includes("interfaceplug") ||
      name.includes("personallink") ||
      name.includes("subdermalgrip")
    );
  });
}

/**
 * Extract all negative modifiers from an attack roll so they carry over onto
 * an Improved Smart Ammunition reroll (14 + 1d10 + LUCK + negative penalties).
 *
 * @param {Array<{ value: number, source?: string }>} [mods=[]]
 * @param {Array<number|string>} [additionalMods=[]]
 * @returns {Array<{ value: number, source: string }>}
 */
export function extractCarryOverPenalties(mods = [], additionalMods = []) {
  const penalties = [];
  for (const mod of mods) {
    const val = Number(mod?.value ?? 0);
    if (Number.isFinite(val) && val < 0) {
      penalties.push({
        value: val,
        source: mod.source || "Penalty",
      });
    }
  }
  for (const extra of additionalMods) {
    const val = Number(extra);
    if (Number.isFinite(val) && val < 0) {
      penalties.push({
        value: val,
        source: "Situational Penalty",
      });
    }
  }
  return penalties;
}

/**
 * Evaluate whether firing a high-recoil CEMK weapon inflicts a Critical Injury
 * (e.g. Budget Arms Carnage without BODY 10 → Torn Muscle; RT-46 Burya without
 * Muscle & Bone Lace or Cyberarm → Broken Arm).
 *
 * @param {object} weapon
 * @param {object} actor
 * @returns {string|null} Critical Injury name to warn/apply, or null if safe
 */
export function checkRecoilCriticalInjury(weapon, actor) {
  const sys = weapon?.system ?? {};
  const injury = sys.recoilCritInjury;
  if (!injury) return null;

  const bodyReq = Number(sys.recoilBodyReq) || 0;
  if (bodyReq > 0) {
    const body = Number(actor?.system?.stats?.body?.value ?? 0);
    return body >= bodyReq ? null : injury;
  }

  // Weapons like Techtronika RT-46 Burya require Muscle & Bone Lace or a Cyberarm.
  const cyberware = actor?.itemTypes?.cyberware ?? [];
  const hasReinforcement = cyberware.some((cw) => {
    if (!cw?.system?.isInstalled) return false;
    if (cw.system.type === "cyberArm" && cw.system.isFoundational) return true;
    const name = normalizeName(cw.name);
    return (
      name.includes("muscleandbonelace") ||
      name.includes("musclebonelace") ||
      name.includes("cyberarm")
    );
  });

  return hasReinforcement ? null : injury;
}

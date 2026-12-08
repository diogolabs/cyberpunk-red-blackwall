/**
 * Pure helper utilities for the Cyberpunk RED Companion-inspired character sheet.
 * Kept Foundry-free so they can be verified directly by unit tests.
 */

export const COMPANION_TABS = [
  {
    id: "overview",
    icon: "fas fa-id-card",
    labelKey: "CPR.companionSheet.tabs.overview",
  },
  {
    id: "fight",
    icon: "fas fa-crosshairs",
    labelKey: "CPR.companionSheet.tabs.fight",
  },
  {
    id: "skills",
    icon: "fas fa-list-check",
    labelKey: "CPR.companionSheet.tabs.skills",
  },
  {
    id: "gear",
    icon: "fas fa-suitcase",
    labelKey: "CPR.companionSheet.tabs.gear",
  },
  {
    id: "cyberware",
    icon: "fas fa-microchip",
    labelKey: "CPR.companionSheet.tabs.cyberware",
  },
  {
    id: "role",
    icon: "fas fa-user-secret",
    labelKey: "CPR.companionSheet.tabs.role",
  },
];

export const MOBILE_BREAKPOINT_PX = 768;

/**
 * Clamp a numeric percentage into `[0, 100]` for visual HP / Humanity bars.
 *
 * @param {number} value
 * @param {number} max
 * @returns {number}
 */
export function computeBarPercent(value, max) {
  const numValue = Number(value) || 0;
  const numMax = Number(max) || 0;
  if (numMax <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((numValue / numMax) * 100)));
}

/**
 * Compute summary vitals and progress-bar state for the Companion Sheet header.
 *
 * @param {object} actor
 * @returns {{
 *   hpValue: number,
 *   hpMax: number,
 *   hpPercent: number,
 *   hpSeverity: "healthy"|"wounded"|"critical",
 *   humanityValue: number,
 *   humanityMax: number,
 *   humanityPercent: number,
 *   humanitySeverity: "stable"|"strained"|"cyberpsycho",
 *   woundState: string,
 *   headSp: number,
 *   bodySp: number,
 *   hasCyberdeck: boolean
 * }}
 */
export function computeCompanionVitals(actor) {
  const derived = actor?.system?.derivedStats ?? {};
  const hpValue = Number(derived.hp?.value ?? 0);
  const hpMax = Number(derived.hp?.max ?? 0);
  const hpPercent = computeBarPercent(hpValue, hpMax);
  const woundState = derived.currentWoundState ?? "notWounded";

  let hpSeverity = "healthy";
  if (
    woundState === "mortallyWounded" ||
    woundState === "dead" ||
    hpValue <= 0
  ) {
    hpSeverity = "critical";
  } else if (woundState === "seriouslyWounded" || hpPercent <= 50) {
    hpSeverity = "wounded";
  }

  const humanityValue = Number(derived.humanity?.value ?? 0);
  const humanityMax = Number(derived.humanity?.max ?? 0);
  const humanityPercent = computeBarPercent(humanityValue, humanityMax);

  let humanitySeverity = "stable";
  if (humanityValue <= 9) {
    humanitySeverity = "cyberpsycho";
  } else if (humanityValue <= 29) {
    humanitySeverity = "strained";
  }

  const external = actor?.system?.externalData ?? {};
  const headSp = Number(external.currentArmorHead?.value ?? 0);
  const bodySp = Number(external.currentArmorBody?.value ?? 0);
  const hasCyberdeck = Boolean(
    actor?.itemTypes?.cyberdeck?.some(
      (deck) => deck?.system?.equipped === "equipped",
    ),
  );

  return {
    hpValue,
    hpMax,
    hpPercent,
    hpSeverity,
    humanityValue,
    humanityMax,
    humanityPercent,
    humanitySeverity,
    woundState,
    headSp,
    bodySp,
    hasCyberdeck,
  };
}

/**
 * Validate a requested Companion tab identifier, falling back to `"overview"`.
 *
 * @param {string} tabId
 * @returns {string}
 */
export function resolveCompanionTab(tabId) {
  return COMPANION_TABS.some((t) => t.id === tabId) ? tabId : "overview";
}

/**
 * Whether a viewport width should automatically engage Mobile Fullscreen mode.
 *
 * @param {number} viewportWidth
 * @returns {boolean}
 */
export function isMobileViewport(viewportWidth) {
  const width = Number(viewportWidth);
  return Number.isFinite(width) && width > 0 && width <= MOBILE_BREAKPOINT_PX;
}

import CPR from "../system/config.js";
import CPRChat from "../chat/cpr-chat.js";
import * as CPRRolls from "../rolls/cpr-rolls.js";
import FoundryCompat from "../utils/foundry-compat.js";
import SystemUtils from "../utils/cpr-systemUtils.js";
import {
  getExDiskSummary,
  getQuickhackRangeMeters,
  getSelfIceSecurity,
  hasNeuroport,
} from "../item/cemk-cyberware.js";
import { QUICKHACKS_BY_ID, QUICKHACK_CATALOG } from "./data/quickhacks-data.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

const BASE_FIREWALL_DV = 6;
const HOLOPHONE_CONTROL_NODE_DV = 10;

const SHORT_CIRCUIT_EXCLUDED_BASE_TYPES = new Set([
  "cyberArm",
  "cyberLeg",
  "cyberEye",
  "cyberAudioSuite",
]);

function normalizeName(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/**
 * Return the actor's highest Netrunner Interface rank (0 if none).
 *
 * @param {object} actor
 * @returns {number}
 */
export function getInterfaceRank(actor) {
  const roles = actor?.itemTypes?.role ?? [];
  let best = 0;
  for (const role of roles) {
    const ability = normalizeName(role?.system?.mainRoleAbility);
    if (ability === "interface") {
      best = Math.max(best, Number(role.system.rank) || 0);
    }
  }
  return best;
}

/**
 * Whether a Netrunner must roll to bypass a Neuroport's built-in base firewall (DV 6).
 * CEMK p. 25–26: Interface Rank 1–2 must roll DV 6; Interface Rank 3+ bypasses automatically.
 *
 * @param {number} interfaceRank
 * @returns {boolean}
 */
export function needsBaseFirewallCheck(interfaceRank) {
  return (Number(interfaceRank) || 0) < 3;
}

/**
 * Return the full list of Quickhacks annotated with unlock state for the given Interface Rank.
 *
 * @param {number} interfaceRank
 * @returns {Array<object>}
 */
export function getAvailableQuickhacks(interfaceRank) {
  const rank = Number(interfaceRank) || 0;
  return QUICKHACK_CATALOG.map((qh) => ({
    ...qh,
    unlocked: rank >= qh.minRank,
  }));
}

/**
 * Build the Neuroport NET Architecture floor stack for a target actor (CEMK p. 26–27):
 *  - Base Firewall (DV 6 for Interface 1–2; does NOT occupy a floor)
 *  - 1 Passwall floor per installed Self-ICE (DV 6 / 8 / 10)
 *  - Any Black ICE programs installed on a connected Cyberdeck
 *  - Control Node: Holophone (DV 10)
 *
 * @param {object} targetActor
 * @returns {{ hasNeuroport: boolean, baseFirewallDv: number, selfIceCount: number, passwallDv: number, floors: Array<object> }}
 */
export function buildNeuroportArchitecture(targetActor) {
  const targetHasNeuroport = hasNeuroport(targetActor);
  if (!targetHasNeuroport) {
    return {
      hasNeuroport: false,
      baseFirewallDv: 0,
      selfIceCount: 0,
      passwallDv: 0,
      floors: [],
    };
  }

  const security = getSelfIceSecurity(targetActor);
  const floors = [];

  for (let i = 0; i < security.passwalls; i += 1) {
    floors.push({
      floor: floors.length + 1,
      type: "passwall",
      label: `Passwall (Self-ICE #${i + 1})`,
      dv: security.passwallDv,
    });
  }

  const equippedDeck = (targetActor?.itemTypes?.cyberdeck ?? []).find(
    (d) => d.system?.equipped === "equipped",
  );
  if (equippedDeck && typeof equippedDeck.getInstalledItems === "function") {
    const blackIcePrograms = equippedDeck
      .getInstalledItems("program")
      .filter((p) => p.system?.class === "blackice");
    for (const bi of blackIcePrograms) {
      floors.push({
        floor: floors.length + 1,
        type: "blackIce",
        label: `Black ICE: ${bi.name}`,
        dv: null,
      });
    }
  }

  floors.push({
    floor: floors.length + 1,
    type: "controlNode",
    label: "Control Node (Holophone)",
    dv: HOLOPHONE_CONTROL_NODE_DV,
  });

  return {
    hasNeuroport: true,
    baseFirewallDv: BASE_FIREWALL_DV,
    selfIceCount: security.count,
    passwallDv: security.passwallDv,
    floors,
  };
}

/**
 * Evaluate whether a Netrunner can Jack In to a target's Neuroport (CEMK p. 16, 26–27).
 *
 * @param {object} params
 * @param {number} params.netrunnerRank
 * @param {object} params.targetActor
 * @param {boolean} [params.directConnection=false]
 * @param {number|null} [params.distanceMeters=null]
 * @param {number} [params.maxRangeMeters=50]
 * @returns {{ ok: boolean, reasonKey?: string, requiresFirewallCheck: boolean, firewallDv: number, skipOpposedForNetrunner: boolean, passwallsToBreach: number, passwallDv: number }}
 */
export function evaluateJackIn({
  netrunnerRank,
  targetActor,
  directConnection = false,
  distanceMeters = null,
  maxRangeMeters = 50,
}) {
  if ((Number(netrunnerRank) || 0) < 1) {
    return {
      ok: false,
      reasonKey: "CPR.quickhacking.error.requiresInterface",
      requiresFirewallCheck: false,
      firewallDv: 0,
      skipOpposedForNetrunner: false,
      passwallsToBreach: 0,
      passwallDv: 0,
    };
  }

  if (!hasNeuroport(targetActor)) {
    return {
      ok: false,
      reasonKey: "CPR.quickhacking.error.targetNoNeuroport",
      requiresFirewallCheck: false,
      firewallDv: 0,
      skipOpposedForNetrunner: false,
      passwallsToBreach: 0,
      passwallDv: 0,
    };
  }

  if (
    typeof distanceMeters === "number" &&
    Number.isFinite(distanceMeters) &&
    distanceMeters > maxRangeMeters
  ) {
    return {
      ok: false,
      reasonKey: "CPR.quickhacking.error.outOfRange",
      requiresFirewallCheck: false,
      firewallDv: 0,
      skipOpposedForNetrunner: false,
      passwallsToBreach: 0,
      passwallDv: 0,
    };
  }

  const security = getSelfIceSecurity(targetActor);
  const targetIsNetrunner = getInterfaceRank(targetActor) > 0;

  return {
    ok: true,
    requiresFirewallCheck: needsBaseFirewallCheck(netrunnerRank),
    firewallDv: needsBaseFirewallCheck(netrunnerRank) ? BASE_FIREWALL_DV : 0,
    // Netrunners always know when their Neuroport is hacked (CEMK p. 16).
    skipOpposedForNetrunner: targetIsNetrunner,
    // Direct Connection bypasses Passwalls (CEMK p. 27).
    passwallsToBreach: directConnection ? 0 : security.passwalls,
    passwallDv: directConnection ? 0 : security.passwallDv,
  };
}

/**
 * Validate whether a Quickhack attempt is permitted on the target (CEMK p. 16–17, 25).
 *
 * @param {object} params
 * @param {number} params.netrunnerRank
 * @param {string} params.quickhackId
 * @param {number} [params.passwallsRemaining=0]
 * @param {boolean} [params.directConnection=false]
 * @param {boolean} [params.alreadyAttemptedThisTurn=false]
 * @param {boolean} [params.targetAware=false]
 * @returns {{ ok: boolean, reasonKey?: string, quickhack?: object }}
 */
export function evaluateQuickhackAttempt({
  netrunnerRank,
  quickhackId,
  passwallsRemaining = 0,
  directConnection = false,
  alreadyAttemptedThisTurn = false,
  targetAware = false,
}) {
  const quickhack = QUICKHACKS_BY_ID[quickhackId];
  if (!quickhack) {
    return { ok: false, reasonKey: "CPR.quickhacking.error.unknownQuickhack" };
  }
  if ((Number(netrunnerRank) || 0) < quickhack.minRank) {
    return {
      ok: false,
      reasonKey: "CPR.quickhacking.error.insufficientInterface",
      quickhack,
    };
  }
  if (!directConnection && passwallsRemaining > 0) {
    return {
      ok: false,
      reasonKey: "CPR.quickhacking.error.passwallsUnbreached",
      quickhack,
    };
  }
  if (alreadyAttemptedThisTurn) {
    return {
      ok: false,
      reasonKey: "CPR.quickhacking.error.oncePerTargetPerTurn",
      quickhack,
    };
  }
  if (quickhack.requiresUnaware && targetAware) {
    return {
      ok: false,
      reasonKey: "CPR.quickhacking.error.lureRequiresUnaware",
      quickhack,
    };
  }
  return { ok: true, quickhack };
}

/**
 * Beat-not-meet DV check (CEMK p. 4): attacker must strictly exceed the DV.
 *
 * @param {number} rollTotal
 * @param {number} dv
 * @returns {boolean}
 */
export function beatsDv(rollTotal, dv) {
  return Number(rollTotal) > Number(dv);
}

/**
 * Filter a target actor's installed cyberware eligible to be disabled by
 * Short Circuit (DV 8) or Cyberware Malfunction (DV 10) per CEMK pp. 16–17.
 *
 * @param {object} targetActor
 * @param {"shortCircuit"|"cyberwareMalfunction"} quickhackId
 * @returns {Array<object>}
 */
export function getEligibleCyberwareForQuickhack(targetActor, quickhackId) {
  const installed = (targetActor?.itemTypes?.cyberware ?? []).filter(
    (cw) => cw?.system?.isInstalled || cw?.system?.isInstalledInActor,
  );

  return installed.filter((cw) => {
    const archetype = cw.system?.cemkArchetype ?? "";
    const norm = normalizeName(cw.name);
    const isNeuroport =
      archetype === "neuroport" ||
      archetype === "neuroportDeckPort" ||
      norm.includes("neuroport");
    if (isNeuroport || cw.system?.core) return false;

    if (quickhackId === "shortCircuit") {
      // Short Circuit cannot disable base Cyberarm/Cyberleg/Cybereye/Cyberaudio Suite
      // (installed options inside them ARE valid targets).
      if (
        cw.system?.isFoundational &&
        SHORT_CIRCUIT_EXCLUDED_BASE_TYPES.has(cw.system?.type)
      ) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Build a Foundry v13/v14-compatible ActiveEffect payload for a Quickhack effect
 * applied to a Meat target (CEMK pp. 16–17).
 *
 * @param {string} quickhackId
 * @param {object} [options]
 * @param {number} [options.moveReduction] - positive number for Slow (1d6)
 * @param {string} [options.origin=""]
 * @returns {object|null}
 */
export function buildQuickhackEffectData(
  quickhackId,
  { moveReduction = 1, origin = "" } = {},
) {
  const qh = QUICKHACKS_BY_ID[quickhackId];
  if (!qh) return null;

  const addMode = FoundryCompat.getAddChangeMode();
  let changes = [];
  let label = `Quickhack: ${qh.name}`;
  let img;

  switch (quickhackId) {
    case "impairMovement":
      changes = [
        { key: "system.stats.move.value", mode: addMode, value: "-1" },
      ];
      img =
        "systems/cyberpunk-red-blackwall/icons/compendium/programs/superglue.svg";
      break;
    case "slow": {
      const penalty = Math.max(1, Number(moveReduction) || 1);
      label = `Quickhack: Slow (-${penalty} MOVE)`;
      changes = [
        {
          key: "system.stats.move.value",
          mode: addMode,
          value: `${-penalty}`,
        },
      ];
      img =
        "systems/cyberpunk-red-blackwall/icons/compendium/programs/worm.svg";
      break;
    }
    case "sonicShock":
      label = "Quickhack: Sonic Shock (Damaged Ear, No Bonus Dmg)";
      changes = [
        { key: "bonuses.perceptionHearing", mode: addMode, value: "-2" },
      ];
      img =
        "systems/cyberpunk-red-blackwall/icons/compendium/programs/nervescrub.svg";
      break;
    case "overheat":
      label = "Quickhack: Overheat (On Fire — 4 Direct HP/Turn)";
      img =
        "systems/cyberpunk-red-blackwall/icons/compendium/programs/hellbolt.svg";
      break;
    case "systemReset":
      label = "Quickhack: System Reset (Unconscious & Prone)";
      img =
        "systems/cyberpunk-red-blackwall/icons/compendium/programs/poison_flatline.svg";
      break;
    case "cyberwareMalfunction":
    case "shortCircuit":
      label = `Quickhack: ${qh.name} (Cyberware Disabled)`;
      img =
        "systems/cyberpunk-red-blackwall/icons/compendium/programs/banhammer.svg";
      break;
    default:
      return null;
  }

  const effect = {
    name: label,
    img,
    origin,
    disabled: false,
    duration: {
      rounds: qh.durationRounds || 1,
      seconds: (qh.durationRounds || 1) * 3,
    },
    flags: {
      [CPR.systemId]: {
        quickhackId,
        ongoingMeatDamage: qh.ongoingDamage || 0,
      },
    },
  };

  if (FoundryCompat.isV14()) {
    effect.system = { changes };
  } else {
    effect.changes = changes;
  }
  return effect;
}

/**
 * Interactive ApplicationV2 console for 2070s Quickhacking of Meat targets.
 */
export class CPRQuickhackingApp extends HandlebarsApplicationMixin(
  ApplicationV2,
) {
  /** @inheritDoc */
  static DEFAULT_OPTIONS = {
    id: "cpr-quickhacking",
    classes: ["cpr", "cpr-quickhacking-app"],
    position: {
      width: 620,
      height: "auto",
    },
    window: {
      icon: "fas fa-terminal",
      title: "CPR.quickhacking.title",
      resizable: true,
    },
    actions: {
      refreshTarget: CPRQuickhackingApp.#onRefreshTarget,
      jackIn: CPRQuickhackingApp.#onJackIn,
      breachPasswall: CPRQuickhackingApp.#onBreachPasswall,
      jackOut: CPRQuickhackingApp.#onJackOut,
      performQuickhack: CPRQuickhackingApp.#onPerformQuickhack,
      rollMeatDamage: CPRQuickhackingApp.#onRollMeatDamage,
      toggleDirect: CPRQuickhackingApp.#onToggleDirect,
    },
  };

  /** @inheritDoc */
  static PARTS = {
    body: {
      template: `systems/${CPR.systemId}/templates/apps/quickhacking-console.hbs`,
    },
  };

  constructor(actor, options = {}) {
    super(options);
    this.actor = actor;
    this.directConnection = false;
    this.passwallsBreached = 0;
    this.connectedTargetId = null;
    this.targetAware = false;
  }

  get title() {
    return `${SystemUtils.Localize("CPR.quickhacking.title")} — ${this.actor.name}`;
  }

  static #resolveTargetToken() {
    const targeted = Array.from(game.user?.targets ?? []);
    if (targeted.length > 0) return targeted[0];
    return null;
  }

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const interfaceRank = getInterfaceRank(this.actor);
    const targetToken = CPRQuickhackingApp.#resolveTargetToken();
    const targetActor = targetToken?.actor ?? null;
    const arch = targetActor
      ? buildNeuroportArchitecture(targetActor)
      : { hasNeuroport: false, selfIceCount: 0, passwallDv: 0, floors: [] };
    const exDisks = getExDiskSummary(this.actor);

    const isConnected =
      Boolean(targetActor) && this.connectedTargetId === targetActor.id;
    const passwallsRemaining = this.directConnection
      ? 0
      : Math.max(0, arch.selfIceCount - this.passwallsBreached);

    context.actor = this.actor;
    context.interfaceRank = interfaceRank;
    context.needsFirewall = needsBaseFirewallCheck(interfaceRank);
    context.maxRange = getQuickhackRangeMeters(this.actor, {
      directConnection: this.directConnection,
    });
    context.directConnection = this.directConnection;
    context.exDisks = exDisks;
    context.targetToken = targetToken;
    context.targetActor = targetActor;
    context.arch = arch;
    context.isConnected = isConnected;
    context.targetAware = this.targetAware;
    context.passwallsRemaining = passwallsRemaining;
    context.quickhacks = getAvailableQuickhacks(interfaceRank);
    return context;
  }

  static #onRefreshTarget() {
    this.render();
  }

  static #onToggleDirect() {
    this.directConnection = !this.directConnection;
    this.render();
  }

  static async #onJackIn() {
    const targetToken = CPRQuickhackingApp.#resolveTargetToken();
    const targetActor = targetToken?.actor;
    if (!targetActor) {
      SystemUtils.DisplayMessage(
        "warn",
        SystemUtils.Localize("CPR.quickhacking.error.noTarget"),
      );
      return;
    }
    const result = await CPRQuickhacking.jackIn(this.actor, targetActor, {
      directConnection: this.directConnection,
      targetToken,
    });
    if (result.connected) {
      this.connectedTargetId = targetActor.id;
      this.passwallsBreached = 0;
      this.targetAware = result.targetAware;
    }
    this.render();
  }

  static async #onBreachPasswall() {
    const targetToken = CPRQuickhackingApp.#resolveTargetToken();
    const targetActor = targetToken?.actor;
    if (!targetActor) return;
    const security = getSelfIceSecurity(targetActor);
    if (security.passwalls <= this.passwallsBreached) return;
    const success = await CPRQuickhacking.breachPasswall(
      this.actor,
      targetActor,
      security.passwallDv,
    );
    if (success) {
      this.passwallsBreached += 1;
    }
    this.render();
  }

  static async #onJackOut() {
    this.connectedTargetId = null;
    this.passwallsBreached = 0;
    this.targetAware = false;
    await ChatMessage.create(
      CPRChat.ChatDataSetup(
        `<div class="cpr-block"><p><strong>${this.actor.name}</strong> — ${SystemUtils.Localize(
          "CPR.quickhacking.jackedOut",
        )}</p></div>`,
      ),
    );
    this.render();
  }

  static async #onPerformQuickhack(event, target) {
    const quickhackId = target.dataset.quickhackId;
    const targetToken = CPRQuickhackingApp.#resolveTargetToken();
    const targetActor = targetToken?.actor ?? null;
    const arch = targetActor
      ? buildNeuroportArchitecture(targetActor)
      : { selfIceCount: 0 };
    const passwallsRemaining = this.directConnection
      ? 0
      : Math.max(0, arch.selfIceCount - this.passwallsBreached);

    const outcome = await CPRQuickhacking.performQuickhack(
      this.actor,
      quickhackId,
      targetActor,
      {
        targetToken,
        passwallsRemaining,
        directConnection: this.directConnection,
        targetAware: this.targetAware,
      },
    );
    if (outcome?.succeeded && outcome.quickhack?.alertsTarget) {
      this.targetAware = true;
    }
    this.render();
  }

  static async #onRollMeatDamage(event, target) {
    const quickhackId = target.dataset.quickhackId;
    const targetToken = CPRQuickhackingApp.#resolveTargetToken();
    await CPRQuickhacking.rollQuickhackMeatDamage(
      this.actor,
      quickhackId,
      targetToken ? [targetToken] : [],
    );
  }
}

/**
 * Public API facade for 2070s Quickhacking (exposed at `game.cpr.api.quickhacking`).
 */
export default class CPRQuickhacking {
  static open(actor) {
    const target =
      actor ?? canvas.tokens?.controlled?.[0]?.actor ?? game.user?.character;
    if (!target) {
      SystemUtils.DisplayMessage(
        "warn",
        SystemUtils.Localize("CPR.quickhacking.error.noActor"),
      );
      return null;
    }
    const app = new CPRQuickhackingApp(target);
    app.render(true);
    return app;
  }

  /**
   * Perform a Jack In action against a target's Neuroport.
   *
   * @param {Actor} netrunner
   * @param {Actor} targetActor
   * @param {object} [options]
   * @returns {Promise<{ connected: boolean, targetAware: boolean }>}
   */
  static async jackIn(
    netrunner,
    targetActor,
    { directConnection = false } = {},
  ) {
    const rank = getInterfaceRank(netrunner);
    const check = evaluateJackIn({
      netrunnerRank: rank,
      targetActor,
      directConnection,
    });
    if (!check.ok) {
      SystemUtils.DisplayMessage("warn", SystemUtils.Localize(check.reasonKey));
      return { connected: false, targetAware: false };
    }

    // Interface 1-2 must clear the Neuroport's built-in DV 6 firewall first.
    if (check.requiresFirewallCheck) {
      const fwRoll = CPRRolls.CPRInterfaceRoll.create(
        "action",
        "Interface",
        rank,
      );
      fwRoll.rollTitle = `${SystemUtils.Localize("CPR.quickhacking.firewallCheck")} (DV ${check.firewallDv})`;
      await fwRoll.roll();
      fwRoll.entityData = { actor: netrunner.id };
      await CPRChat.RenderRollCard(fwRoll);
      if (!beatsDv(fwRoll.resultTotal, check.firewallDv)) {
        SystemUtils.DisplayMessage(
          "warn",
          SystemUtils.Localize("CPR.quickhacking.firewallFailed"),
        );
        return { connected: false, targetAware: false };
      }
    }

    let targetAware = check.skipOpposedForNetrunner || directConnection;
    if (!targetAware) {
      const nrRoll = CPRRolls.CPRInterfaceRoll.create(
        "action",
        "Interface",
        rank,
      );
      nrRoll.rollTitle = `${SystemUtils.Localize("CPR.quickhacking.jackIn")}: ${targetActor.name}`;
      await nrRoll.roll();

      const targetWill = Number(targetActor.system?.stats?.will?.value ?? 0);
      const defRoll = CPRRolls.CPRStatRoll.create("WILL", targetWill);
      await defRoll.roll();

      // Netrunner still jacks in even on failure, but target is aware (CEMK p. 16).
      targetAware = !beatsDv(nrRoll.resultTotal, defRoll.resultTotal);

      const content = `<div class="cpr-block">
        <p><strong>${netrunner.name}</strong> ${SystemUtils.Localize("CPR.quickhacking.jackedInto")} <strong>${targetActor.name}</strong></p>
        <p class="text-small">Interface: <strong>${nrRoll.resultTotal}</strong> vs WILL: <strong>${defRoll.resultTotal}</strong> — ${
          targetAware
            ? SystemUtils.Localize("CPR.quickhacking.targetAware")
            : SystemUtils.Localize("CPR.quickhacking.targetUnaware")
        }</p>
        <p class="text-small">
          <a class="clickable" data-action="quickhackEject" data-netrunner-id="${netrunner.id}" data-target-id="${targetActor.id}">
            <i class="fas fa-eject"></i> ${SystemUtils.Localize("CPR.quickhacking.ejectAction")}
          </a>
        </p>
      </div>`;
      await ChatMessage.create(CPRChat.ChatDataSetup(content));
    }

    return { connected: true, targetAware };
  }

  /**
   * Roll Interface + 1d10 to Breach a Self-ICE Passwall.
   */
  static async breachPasswall(netrunner, targetActor, passwallDv) {
    const rank = getInterfaceRank(netrunner);
    const roll = CPRRolls.CPRInterfaceRoll.create("action", "Interface", rank);
    roll.rollTitle = `${SystemUtils.Localize("CPR.quickhacking.breach")} (${targetActor.name} — DV ${passwallDv})`;
    await roll.roll();
    roll.entityData = { actor: netrunner.id };
    await CPRChat.RenderRollCard(roll);
    return beatsDv(roll.resultTotal, passwallDv);
  }

  /**
   * Perform a Quickhack check (`Interface + 1d10` vs Quickhack DV) and post a rich
   * combat card with one-click Meat Damage / Apply Effect actions.
   */
  static async performQuickhack(
    netrunner,
    quickhackId,
    targetActor = null,
    {
      targetToken = null,
      passwallsRemaining = 0,
      directConnection = false,
      targetAware = false,
    } = {},
  ) {
    const rank = getInterfaceRank(netrunner);
    const check = evaluateQuickhackAttempt({
      netrunnerRank: rank,
      quickhackId,
      passwallsRemaining,
      directConnection,
      targetAware,
    });
    if (!check.ok) {
      SystemUtils.DisplayMessage("warn", SystemUtils.Localize(check.reasonKey));
      return { succeeded: false, quickhack: check.quickhack };
    }

    const { quickhack } = check;
    const roll = CPRRolls.CPRInterfaceRoll.create("action", "Interface", rank);
    roll.rollTitle = `${quickhack.name} (DV ${quickhack.dv})`;
    await roll.roll();
    roll.entityData = { actor: netrunner.id };
    await CPRChat.RenderRollCard(roll);

    const succeeded = beatsDv(roll.resultTotal, quickhack.dv);
    const targetName = targetToken?.name ?? targetActor?.name ?? "Meat Target";
    const targetActorId = targetActor?.id ?? "";
    const targetTokenId = targetToken?.id ?? "";

    const actionButtons = [];
    if (succeeded && quickhack.dealsMeatDamage) {
      actionButtons.push(
        `<a class="clickable" data-action="quickhackMeatDamage" data-netrunner-id="${netrunner.id}" data-quickhack-id="${quickhack.id}" data-target-id="${targetActorId}" data-token-id="${targetTokenId}">
          <i class="fas fa-bolt red-fg"></i> ${SystemUtils.Format(
            "CPR.quickhacking.rollMeatDamageButton",
            { formula: quickhack.damageFormula },
          )}
        </a>`,
      );
    }
    if (succeeded && quickhack.id !== "synapseBurnout") {
      actionButtons.push(
        `<a class="clickable" data-action="quickhackApplyEffect" data-netrunner-id="${netrunner.id}" data-quickhack-id="${quickhack.id}" data-target-id="${targetActorId}" data-token-id="${targetTokenId}">
          <i class="fas fa-microchip"></i> ${SystemUtils.Localize(
            "CPR.quickhacking.applyEffectButton",
          )}
        </a>`,
      );
    }

    const content = `<div class="cpr-block">
      <p><strong>${quickhack.name}</strong> vs <strong>${targetName}</strong> (DV ${quickhack.dv}) — <strong>${
        succeeded
          ? SystemUtils.Localize("CPR.rolls.success")
          : SystemUtils.Localize("CPR.rolls.failed")
      }</strong> (${roll.resultTotal})</p>
      <p class="text-small">${SystemUtils.Localize(quickhack.summaryKey)}</p>
      ${actionButtons.length > 0 ? `<div class="flexrow">${actionButtons.join(" &nbsp;|&nbsp; ")}</div>` : ""}
    </div>`;
    await ChatMessage.create(CPRChat.ChatDataSetup(content));

    return { succeeded, quickhack, roll };
  }

  /**
   * Roll Meat-target direct HP damage for damaging Quickhacks (`Synapse Burnout` 3d6,
   * `Overheat` 4 direct HP/turn). Uses `count: 0` (never crits), `location: "quickhack"`,
   * `ablation: 0`, and `ignoreArmorPercent: 100` (CEMK pp. 12, 16–17).
   */
  static async rollQuickhackMeatDamage(
    netrunner,
    quickhackId,
    targetTokens = [],
  ) {
    const qh = QUICKHACKS_BY_ID[quickhackId];
    if (!qh || !qh.dealsMeatDamage || !qh.damageFormula) return null;

    const damageRoll = CPRRolls.CPRDamageRoll.create(
      `${qh.name} (${SystemUtils.Localize("CPR.quickhacking.meatDamageLabel")})`,
      qh.damageFormula,
      "program",
      { threshold: 0, count: 0, bonus: 0 },
    );
    damageRoll.location = "quickhack";
    damageRoll.rollCardExtraArgs.ablationValue = 0;
    damageRoll.rollCardExtraArgs.ignoreArmorPercent = 100;
    damageRoll.rollCardExtraArgs.ignoreBelowSP = 0;
    damageRoll.rollCardExtraArgs.isQuickhackDamage = true;
    damageRoll.rollCardExtraArgs.rollDescription = SystemUtils.Localize(
      "CPR.quickhacking.directHpNoArmorNote",
    );

    await damageRoll.roll();
    const resolvedTokens =
      targetTokens.length > 0
        ? targetTokens
        : SystemUtils.getUserTargetedOrSelected("targeted");
    damageRoll.entityData = {
      actor: netrunner?.id ?? null,
      tokens: resolvedTokens,
    };
    await CPRChat.RenderRollCard(damageRoll);
    return damageRoll;
  }

  /**
   * Apply a Quickhack's non-damage Active Effect (or Overheat burn tracker / Slow 1d6)
   * onto the Meat target actor.
   */
  static async applyQuickhackEffect(quickhackId, targetActor, origin = "") {
    if (!targetActor) {
      SystemUtils.DisplayMessage(
        "warn",
        SystemUtils.Localize("CPR.quickhacking.error.noTarget"),
      );
      return null;
    }

    let moveReduction = 1;
    if (quickhackId === "slow") {
      const slowRoll = CPRRolls.CPRRoll.create("Quickhack: Slow", "1d6");
      await slowRoll.roll();
      moveReduction = slowRoll.resultTotal;
    }

    const effectData = buildQuickhackEffectData(quickhackId, {
      moveReduction,
      origin,
    });
    if (effectData) {
      await targetActor.createEmbeddedDocuments("ActiveEffect", [effectData]);
      SystemUtils.DisplayMessage(
        "notify",
        SystemUtils.Format("CPR.quickhacking.effectApplied", {
          effect: effectData.name,
          target: targetActor.name,
        }),
      );
    }
    return effectData;
  }

  /**
   * Target attempts to Eject an invading Netrunner:
   * `WILL + Concentration + 1d10` vs Netrunner's `Interface + 1d10` (CEMK p. 16).
   */
  static async ejectNetrunner(targetActor, netrunner) {
    const will = Number(targetActor.system?.stats?.will?.value ?? 0);
    const concentration =
      typeof targetActor.getSkillLevel === "function"
        ? targetActor.getSkillLevel("Concentration")
        : 0;
    const defRoll = CPRRolls.CPRSkillRoll.create(
      "WILL",
      will,
      "Concentration",
      concentration,
    );
    await defRoll.roll();

    const nrRank = getInterfaceRank(netrunner);
    const nrRoll = CPRRolls.CPRInterfaceRoll.create(
      "action",
      "Interface",
      nrRank,
    );
    await nrRoll.roll();

    const ejected = beatsDv(defRoll.resultTotal, nrRoll.resultTotal);
    const content = `<div class="cpr-block">
      <p><strong>${targetActor.name}</strong> — ${SystemUtils.Localize("CPR.quickhacking.ejectAction")} vs <strong>${netrunner.name}</strong></p>
      <p class="text-small">WILL + Concentration: <strong>${defRoll.resultTotal}</strong> vs Interface: <strong>${nrRoll.resultTotal}</strong> — <strong>${
        ejected
          ? SystemUtils.Localize("CPR.quickhacking.ejectedSuccess")
          : SystemUtils.Localize("CPR.quickhacking.ejectedFail")
      }</strong></p>
    </div>`;
    await ChatMessage.create(CPRChat.ChatDataSetup(content));
    return ejected;
  }
}

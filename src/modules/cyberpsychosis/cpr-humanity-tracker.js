import CPR from "../system/config.js";
import CPRChat from "../chat/cpr-chat.js";
import * as CPRRolls from "../rolls/cpr-rolls.js";
import SystemUtils from "../utils/cpr-systemUtils.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/**
 * CEMK p. 28 Humanity Loss Incidents.
 */
export const HUMANITY_LOSS_INCIDENTS = [
  {
    id: "loss_witness_torture",
    formula: "1d6",
    direction: "loss",
    labelKey: "CPR.humanityTracker.incident.witnessTorture",
  },
  {
    id: "loss_death_threat",
    formula: "1d6",
    direction: "loss",
    labelKey: "CPR.humanityTracker.incident.deathThreat",
  },
  {
    id: "loss_robbed_or_unjust",
    formula: "1d6",
    direction: "loss",
    labelKey: "CPR.humanityTracker.incident.robbedOrUnjust",
  },
  {
    id: "loss_gruesome_killing",
    formula: "1d6",
    direction: "loss",
    labelKey: "CPR.humanityTracker.incident.gruesomeKilling",
  },
  {
    id: "loss_participate_torture",
    formula: "2d6",
    direction: "loss",
    labelKey: "CPR.humanityTracker.incident.participateTorture",
  },
  {
    id: "loss_first_kill",
    formula: "2d6",
    direction: "loss",
    labelKey: "CPR.humanityTracker.incident.firstKill",
  },
  {
    id: "loss_loved_one_died_away",
    formula: "2d6",
    direction: "loss",
    labelKey: "CPR.humanityTracker.incident.lovedOneDiedAway",
  },
  {
    id: "loss_being_tortured",
    formula: "3d6",
    direction: "loss",
    labelKey: "CPR.humanityTracker.incident.beingTortured",
  },
  {
    id: "loss_murder_innocent",
    formula: "3d6",
    direction: "loss",
    labelKey: "CPR.humanityTracker.incident.murderInnocent",
  },
  {
    id: "loss_witness_loved_one_murder",
    formula: "3d6",
    direction: "loss",
    labelKey: "CPR.humanityTracker.incident.witnessLovedOneMurder",
  },
];

/**
 * CEMK p. 28 Humanity Gain Incidents.
 */
export const HUMANITY_GAIN_INCIDENTS = [
  {
    id: "gain_defeat_enemy",
    formula: "1d6",
    direction: "gain",
    labelKey: "CPR.humanityTracker.incident.defeatEnemy",
  },
  {
    id: "gain_reconcile_family",
    formula: "1d6",
    direction: "gain",
    labelKey: "CPR.humanityTracker.incident.reconcileFamily",
  },
  {
    id: "gain_make_true_friend",
    formula: "2d6",
    direction: "gain",
    labelKey: "CPR.humanityTracker.incident.makeTrueFriend",
  },
  {
    id: "gain_save_life",
    formula: "2d6",
    direction: "gain",
    labelKey: "CPR.humanityTracker.incident.saveLife",
  },
  {
    id: "gain_party_1k",
    formula: "2d6",
    direction: "gain",
    labelKey: "CPR.humanityTracker.incident.party1k",
  },
  {
    id: "gain_life_affirming",
    formula: "3d6",
    direction: "gain",
    labelKey: "CPR.humanityTracker.incident.lifeAffirming",
  },
  {
    id: "gain_party_10k",
    formula: "3d6",
    direction: "gain",
    labelKey: "CPR.humanityTracker.incident.party10k",
  },
];

/**
 * CEMK p. 29 Long Term Environmental Effects — Humanity Loss.
 */
export const HUMANITY_LOSS_ENVIRONMENTAL = [
  {
    id: "env_loss_kibble",
    formula: "1d6",
    labelKey: "CPR.humanityTracker.env.lossKibble",
  },
  {
    id: "env_loss_info_overload",
    formula: "1d6",
    labelKey: "CPR.humanityTracker.env.lossInfoOverload",
  },
  {
    id: "env_loss_cube_hotel",
    formula: "1d6",
    labelKey: "CPR.humanityTracker.env.lossCubeHotel",
  },
  {
    id: "env_loss_corp_work",
    formula: "1d6",
    labelKey: "CPR.humanityTracker.env.lossCorpWork",
  },
  {
    id: "env_loss_unmourned_loss",
    formula: "1d6",
    labelKey: "CPR.humanityTracker.env.lossUnmournedLoss",
  },
  {
    id: "env_loss_wounded_month",
    formula: "1d6",
    labelKey: "CPR.humanityTracker.env.lossWoundedMonth",
  },
  {
    id: "env_loss_imprisoned",
    formula: "2d6",
    labelKey: "CPR.humanityTracker.env.lossImprisoned",
  },
  {
    id: "env_loss_starvation",
    formula: "2d6",
    labelKey: "CPR.humanityTracker.env.lossStarvation",
  },
  {
    id: "env_loss_warzone",
    formula: "3d6",
    labelKey: "CPR.humanityTracker.env.lossWarzone",
  },
];

/**
 * CEMK p. 29 Long Term Environmental Effects — Humanity Gain.
 */
export const HUMANITY_GAIN_ENVIRONMENTAL = [
  {
    id: "env_gain_true_friend",
    formula: "1d6",
    labelKey: "CPR.humanityTracker.env.gainTrueFriend",
  },
  {
    id: "env_gain_family",
    formula: "1d6",
    labelKey: "CPR.humanityTracker.env.gainFamily",
  },
  {
    id: "env_gain_week_off",
    formula: "1d6",
    labelKey: "CPR.humanityTracker.env.gainWeekOff",
  },
  {
    id: "env_gain_outside_city",
    formula: "1d6",
    labelKey: "CPR.humanityTracker.env.gainOutsideCity",
  },
  {
    id: "env_gain_fresh_food",
    formula: "1d6",
    labelKey: "CPR.humanityTracker.env.gainFreshFood",
  },
  {
    id: "env_gain_conapt",
    formula: "2d6",
    labelKey: "CPR.humanityTracker.env.gainConapt",
  },
];

export const ALL_INCIDENTS = [
  ...HUMANITY_LOSS_INCIDENTS,
  ...HUMANITY_GAIN_INCIDENTS,
];

/**
 * Apply a signed Humanity delta respecting maximum Humanity (CEMK p. 28).
 * Upper-clamped at `max`; negative values allowed down to -100.
 *
 * @param {number} current
 * @param {number} max
 * @param {number} delta
 * @returns {{ newValue: number, appliedDelta: number, cappedAtMax: boolean, newEmp: number }}
 */
export function applyHumanityDelta(current, max, delta) {
  const cur = Number(current) || 0;
  const ceiling = Number(max) || 0;
  const raw = cur + (Number(delta) || 0);
  const clamped = Math.max(-100, Math.min(ceiling, raw));
  return {
    newValue: clamped,
    appliedDelta: clamped - cur,
    cappedAtMax: raw > ceiling,
    newEmp: Math.max(0, Math.floor(clamped / 10)),
  };
}

/**
 * Evaluate monthly Long Term Environmental Effects and check whether
 * "Living the Good Life" (+3d6 bonus Gain when >= 4 Gains and < 3 Losses) applies (CEMK p. 29).
 *
 * @param {{ lossIds?: string[], gainIds?: string[] }} params
 * @returns {{ lossItems: Array<object>, gainItems: Array<object>, livingGoodLife: boolean, lossFormulas: string[], gainFormulas: string[] }}
 */
export function evaluateMonthlyEnvironmentalHumanity({
  lossIds = [],
  gainIds = [],
} = {}) {
  const lossSet = new Set(lossIds);
  const gainSet = new Set(gainIds);
  const lossItems = HUMANITY_LOSS_ENVIRONMENTAL.filter((e) =>
    lossSet.has(e.id),
  );
  const gainItems = HUMANITY_GAIN_ENVIRONMENTAL.filter((e) =>
    gainSet.has(e.id),
  );
  const livingGoodLife = gainItems.length >= 4 && lossItems.length < 3;

  const lossFormulas = lossItems.map((e) => e.formula);
  const gainFormulas = gainItems.map((e) => e.formula);
  if (livingGoodLife) {
    gainFormulas.push("3d6");
  }

  return {
    lossItems,
    gainItems,
    livingGoodLife,
    lossFormulas,
    gainFormulas,
  };
}

/**
 * Inspect an actor's lifestyle text/cost to suggest default monthly environmental checkboxes.
 *
 * @param {object} actor
 * @returns {{ lossIds: string[], gainIds: string[] }}
 */
export function detectLifestyleEnvironmentalDefaults(actor) {
  const lossIds = [];
  const gainIds = [];
  const desc = String(
    actor?.system?.lifestyle?.description ?? "",
  ).toLowerCase();
  const housing = String(
    actor?.system?.housing?.description ?? "",
  ).toLowerCase();

  if (desc.includes("kibble")) {
    lossIds.push("env_loss_kibble");
  } else if (desc.includes("fresh food")) {
    gainIds.push("env_gain_fresh_food");
  }

  if (housing.includes("cube hotel")) {
    lossIds.push("env_loss_cube_hotel");
  } else if (
    housing.includes("corporate conapt") ||
    housing.includes("upscale conapt") ||
    housing.includes("luxury penthouse") ||
    housing.includes("corporate beaverville")
  ) {
    gainIds.push("env_gain_conapt");
  }

  return { lossIds, gainIds };
}

/**
 * ApplicationV2 tracker for CEMK (2070s) Humanity Loss & Gain Incidents
 * and Monthly Long Term Environmental Checks.
 */
export class CPRHumanityTrackerApp extends HandlebarsApplicationMixin(
  ApplicationV2,
) {
  static DEFAULT_OPTIONS = {
    id: "cpr-humanity-tracker",
    classes: ["cpr", "cpr-humanity-tracker-app"],
    position: {
      width: 580,
      height: "auto",
    },
    window: {
      icon: "fas fa-heart-pulse",
      title: "CPR.humanityTracker.title",
      resizable: true,
    },
    actions: {
      applyIncident: CPRHumanityTrackerApp.#onApplyIncident,
      runMonthly: CPRHumanityTrackerApp.#onRunMonthly,
    },
  };

  static PARTS = {
    body: {
      template: `systems/${CPR.systemId}/templates/apps/humanity-tracker.hbs`,
    },
  };

  constructor(actor, options = {}) {
    super(options);
    this.actor = actor;
  }

  get title() {
    return `${SystemUtils.Localize("CPR.humanityTracker.title")} — ${this.actor.name}`;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const defaults = detectLifestyleEnvironmentalDefaults(this.actor);
    const lossSet = new Set(defaults.lossIds);
    const gainSet = new Set(defaults.gainIds);

    context.actor = this.actor;
    context.humanity = this.actor.system.derivedStats.humanity;
    context.emp = this.actor.system.stats.emp;
    context.lossIncidents = HUMANITY_LOSS_INCIDENTS;
    context.gainIncidents = HUMANITY_GAIN_INCIDENTS;
    context.lossEnvironmental = HUMANITY_LOSS_ENVIRONMENTAL.map((e) => ({
      ...e,
      checked: lossSet.has(e.id),
    }));
    context.gainEnvironmental = HUMANITY_GAIN_ENVIRONMENTAL.map((e) => ({
      ...e,
      checked: gainSet.has(e.id),
    }));
    return context;
  }

  static async #onApplyIncident(_event, target) {
    const incidentId = target.dataset.incidentId;
    await CPRHumanityTracker.applyIncident(this.actor, incidentId);
    this.render();
  }

  static async #onRunMonthly() {
    const root = this.element;
    const lossIds = Array.from(
      root.querySelectorAll('input[name="envLoss"]:checked'),
    ).map((el) => el.value);
    const gainIds = Array.from(
      root.querySelectorAll('input[name="envGain"]:checked'),
    ).map((el) => el.value);

    await CPRHumanityTracker.runMonthlyCheck(this.actor, { lossIds, gainIds });
    this.render();
  }
}

/**
 * Public API facade for CEMK 2070s Humanity Loss & Gain (`game.cpr.api.humanity`).
 */
export default class CPRHumanityTracker {
  static open(actor) {
    const target =
      actor ?? canvas.tokens?.controlled?.[0]?.actor ?? game.user?.character;
    if (!target) {
      SystemUtils.DisplayMessage(
        "warn",
        SystemUtils.Localize("CPR.humanityTracker.error.noActor"),
      );
      return null;
    }
    const app = new CPRHumanityTrackerApp(target);
    app.render(true);
    return app;
  }

  static async _commitHumanityChange(actor, delta, reason) {
    const current = Number(actor.system.derivedStats.humanity.value) || 0;
    const max = Number(actor.system.derivedStats.humanity.max) || 0;
    const result = applyHumanityDelta(current, max, delta);

    const transactions = foundry.utils.duplicate(
      actor.system.derivedStats.humanity.transactions ?? [],
    );
    const sign = result.appliedDelta >= 0 ? "+" : "";
    transactions.push([
      `${sign}${result.appliedDelta} (${result.newValue})`,
      reason,
    ]);

    await actor.update({
      "system.derivedStats.humanity.value": result.newValue,
      "system.derivedStats.humanity.transactions": transactions,
      "system.stats.emp.value": result.newEmp,
    });

    return result;
  }

  static async applyIncident(actor, incidentId) {
    const incident = ALL_INCIDENTS.find((i) => i.id === incidentId);
    if (!incident || !actor) return null;

    const label = SystemUtils.Localize(incident.labelKey);
    const roll = CPRRolls.CPRRoll.create(label, incident.formula);
    await roll.roll();

    const signedDelta =
      incident.direction === "loss" ? -roll.resultTotal : roll.resultTotal;
    const result = await CPRHumanityTracker._commitHumanityChange(
      actor,
      signedDelta,
      label,
    );

    const content = `<div class="cpr-block">
      <p><strong>${actor.name}</strong> — ${SystemUtils.Localize("CPR.humanityTracker.title")}</p>
      <p class="text-small">${label} (${incident.formula}): <strong>${
        signedDelta >= 0 ? `+${signedDelta}` : signedDelta
      }</strong> → <strong>${result.newValue} / ${actor.system.derivedStats.humanity.max}</strong> (EMP ${result.newEmp})</p>
      ${
        result.newValue <= 29
          ? `<p class="text-small text-semi">${SystemUtils.Localize("CPR.humanityTracker.cyberpsychosisWarning")}</p>`
          : ""
      }
    </div>`;
    await ChatMessage.create(CPRChat.ChatDataSetup(content));
    return { roll, result };
  }

  static async runMonthlyCheck(actor, { lossIds = [], gainIds = [] } = {}) {
    if (!actor) return null;
    const plan = evaluateMonthlyEnvironmentalHumanity({ lossIds, gainIds });
    if (plan.lossFormulas.length === 0 && plan.gainFormulas.length === 0) {
      SystemUtils.DisplayMessage(
        "warn",
        SystemUtils.Localize("CPR.humanityTracker.error.nothingSelected"),
      );
      return null;
    }

    let totalLoss = 0;
    for (const formula of plan.lossFormulas) {
      const r = CPRRolls.CPRRoll.create("Environmental Loss", formula);
      await r.roll();
      totalLoss += r.resultTotal;
    }

    let totalGain = 0;
    for (const formula of plan.gainFormulas) {
      const r = CPRRolls.CPRRoll.create("Environmental Gain", formula);
      await r.roll();
      totalGain += r.resultTotal;
    }

    const netDelta = totalGain - totalLoss;
    const reason = SystemUtils.Format(
      "CPR.humanityTracker.monthlyLedgerReason",
      {
        gain: totalGain,
        loss: totalLoss,
      },
    );
    const result = await CPRHumanityTracker._commitHumanityChange(
      actor,
      netDelta,
      reason,
    );

    const content = `<div class="cpr-block">
      <p><strong>${actor.name}</strong> — ${SystemUtils.Localize("CPR.humanityTracker.monthlyTitle")}</p>
      <p class="text-small">${SystemUtils.Format(
        "CPR.humanityTracker.monthlySummary",
        {
          gain: totalGain,
          loss: totalLoss,
          net: netDelta >= 0 ? `+${netDelta}` : `${netDelta}`,
          total: result.newValue,
          max: actor.system.derivedStats.humanity.max,
          emp: result.newEmp,
        },
      )}</p>
      ${
        plan.livingGoodLife
          ? `<p class="text-small text-semi">${SystemUtils.Localize("CPR.humanityTracker.livingGoodLifeTriggered")}</p>`
          : ""
      }
      ${
        result.newValue <= 29
          ? `<p class="text-small text-semi">${SystemUtils.Localize("CPR.humanityTracker.cyberpsychosisWarning")}</p>`
          : ""
      }
    </div>`;
    await ChatMessage.create(CPRChat.ChatDataSetup(content));
    return { plan, totalLoss, totalGain, netDelta, result };
  }
}

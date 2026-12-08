import CPR from "../system/config.js";
import CPRChat from "../chat/cpr-chat.js";
import * as CPRRolls from "../rolls/cpr-rolls.js";
import SystemUtils from "../utils/cpr-systemUtils.js";
import {
  SPM_CATEGORIES,
  SPM_TABLES,
  SPM_TABLES_BY_ID,
} from "./data/spm-tables-data.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export const SPM_PACK_ID = `${CPR.systemId}.spm_tables`;

/**
 * Look up a Single Player Mode+ table definition by id.
 *
 * @param {string} tableId
 * @returns {object|null}
 */
export function findSpmTable(tableId) {
  return SPM_TABLES_BY_ID[tableId] ?? null;
}

/**
 * Filter Single Player Mode+ tables by category ("all" or category id) and optional search query.
 *
 * @param {string} [category="all"]
 * @param {string} [query=""]
 * @returns {Array<object>}
 */
export function getTablesByCategory(category = "all", query = "") {
  const normalizedQuery = String(query ?? "")
    .trim()
    .toLowerCase();
  return SPM_TABLES.filter((table) => {
    if (category && category !== "all" && table.category !== category) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      table.shortName.toLowerCase().includes(normalizedQuery) ||
      table.description.toLowerCase().includes(normalizedQuery) ||
      table.category.toLowerCase().includes(normalizedQuery)
    );
  });
}

/**
 * Resolve the matching `[min, max, text]` entry on a table for a given numeric roll value.
 *
 * @param {object} table
 * @param {number} rollValue
 * @returns {{ min: number, max: number, text: string }|null}
 */
export function resolveTableEntry(table, rollValue) {
  if (!table || !Array.isArray(table.entries)) return null;
  const val = Number(rollValue);
  for (const [min, max, text] of table.entries) {
    if (val >= min && val <= max) {
      return { min, max, text };
    }
  }
  return null;
}

/**
 * Extract the die face count from a `"1dN"` formula (e.g. `"1d10"` -> `10`).
 *
 * @param {string} formula
 * @returns {number}
 */
export function getDieSides(formula) {
  const match = /^\s*1d(\d+)\s*$/i.exec(String(formula ?? ""));
  return match ? Number.parseInt(match[1], 10) : 6;
}

/**
 * Pure deterministic roller for unit testing and offline evaluation.
 *
 * @param {string} tableId
 * @param {() => number} [rng=Math.random]
 * @returns {{ table: object, rollTotal: number, text: string }|null}
 */
export function rollSpmTablePure(tableId, rng = Math.random) {
  const table = findSpmTable(tableId);
  if (!table) return null;
  const sides = getDieSides(table.formula);
  const rollTotal = Math.min(sides, Math.max(1, Math.floor(rng() * sides) + 1));
  const matched = resolveTableEntry(table, rollTotal);
  return {
    table,
    rollTotal,
    text: matched?.text ?? "",
  };
}

/**
 * Interactive ApplicationV2 panel for rolling Single Player Mode+ tables
 * with category tabs, search, private/whisper toggle, Quick NPC Profile,
 * and recent roll history.
 */
export class CPRSinglePlayerApp extends HandlebarsApplicationMixin(
  ApplicationV2,
) {
  /** @inheritDoc */
  static DEFAULT_OPTIONS = {
    id: "cpr-single-player-console",
    classes: ["cpr", "cpr-solo-app"],
    position: {
      width: 680,
      height: 620,
    },
    window: {
      icon: "fas fa-dice-d20",
      title: "CPR.solo.title",
      resizable: true,
    },
    actions: {
      selectCategory: CPRSinglePlayerApp.#onSelectCategory,
      toggleWhisper: CPRSinglePlayerApp.#onToggleWhisper,
      rollTable: CPRSinglePlayerApp.#onRollTable,
      openTable: CPRSinglePlayerApp.#onOpenTable,
      rollNpcProfile: CPRSinglePlayerApp.#onRollNpcProfile,
      clearHistory: CPRSinglePlayerApp.#onClearHistory,
    },
  };

  /** @inheritDoc */
  static PARTS = {
    body: {
      template: `systems/${CPR.systemId}/templates/apps/single-player-console.hbs`,
      scrollable: [".solo-table-list"],
    },
  };

  #activeCategory = "all";

  #searchQuery = "";

  #whisper = false;

  #history = [];

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.categories = [
      {
        id: "all",
        icon: "fas fa-layer-group",
        labelKey: "CPR.solo.category.all",
        active: this.#activeCategory === "all",
      },
      ...SPM_CATEGORIES.map((cat) => ({
        ...cat,
        active: this.#activeCategory === cat.id,
      })),
    ];
    context.activeCategory = this.#activeCategory;
    context.searchQuery = this.#searchQuery;
    context.whisper = this.#whisper;
    context.tables = getTablesByCategory(
      this.#activeCategory,
      this.#searchQuery,
    );
    context.history = this.#history;
    return context;
  }

  /** @override */
  _onRender(context, options) {
    super._onRender(context, options);
    const searchInput = this.element?.querySelector(".solo-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", async (event) => {
        this.#searchQuery = event.target.value;
        const caret = event.target.selectionStart ?? this.#searchQuery.length;
        await this.render();
        const refreshed = this.element?.querySelector(".solo-search-input");
        if (refreshed) {
          refreshed.focus();
          refreshed.setSelectionRange(caret, caret);
        }
      });
    }
  }

  static #onSelectCategory(_event, target) {
    this.#activeCategory = target.dataset.category || "all";
    this.render();
  }

  static #onToggleWhisper() {
    this.#whisper = !this.#whisper;
    this.render();
  }

  static async #onRollTable(_event, target) {
    const tableId = target.dataset.tableId;
    const outcome = await CPRSinglePlayer.rollTable(tableId, {
      whisper: this.#whisper,
    });
    if (outcome) {
      this.#pushHistory({
        tableName: outcome.table.shortName,
        rollTotal: outcome.rollTotal,
        formula: outcome.table.formula,
        text: outcome.text,
      });
      this.render();
    }
  }

  static async #onOpenTable(_event, target) {
    const tableId = target.dataset.tableId;
    await CPRSinglePlayer.openCompendiumTable(tableId);
  }

  static async #onRollNpcProfile() {
    const profile = await CPRSinglePlayer.rollNpcProfile({
      whisper: this.#whisper,
    });
    if (profile) {
      this.#pushHistory({
        tableName: SystemUtils.Localize("CPR.solo.quickNpcProfile"),
        rollTotal: "NPC",
        formula: "3×1d10",
        text: `${profile.motivation.text} | ${profile.aggression.text} | ${profile.competence.text}`,
      });
      this.render();
    }
  }

  static #onClearHistory() {
    this.#history = [];
    this.render();
  }

  #pushHistory(entry) {
    this.#history = [entry, ...this.#history].slice(0, 8);
  }
}

/**
 * Public API facade for Single Player Mode+ (`game.cpr.api.solo`).
 */
export default class CPRSinglePlayer {
  static open() {
    const existing = foundry.applications?.instances?.get(
      "cpr-single-player-console",
    );
    if (existing) {
      existing.render(true);
      return existing;
    }
    const app = new CPRSinglePlayerApp();
    app.render(true);
    return app;
  }

  /**
   * Open the corresponding native Foundry RollTable from the `spm_tables` compendium.
   *
   * @param {string} tableId
   * @returns {Promise<RollTable|null>}
   */
  static async openCompendiumTable(tableId) {
    const tableDef = findSpmTable(tableId);
    if (!tableDef) return null;
    const doc = await SystemUtils.GetCompendiumDoc(SPM_PACK_ID, tableDef.name);
    if (doc?.sheet) {
      doc.sheet.render(true);
    }
    return doc;
  }

  /**
   * Roll a Single Player Mode+ table and post the result to chat.
   * Uses the native compendium RollTable when available, falling back to `CPRRoll`.
   *
   * @param {string} tableId
   * @param {{ whisper?: boolean }} [options]
   * @returns {Promise<{ table: object, rollTotal: number, text: string }|null>}
   */
  static async rollTable(tableId, { whisper = false } = {}) {
    const tableDef = findSpmTable(tableId);
    if (!tableDef) return null;

    const rollMode = whisper
      ? CONST.DICE_ROLL_MODES.SELF
      : game.settings.get("core", "rollMode");

    const doc = await SystemUtils.GetCompendiumDoc(SPM_PACK_ID, tableDef.name);
    if (doc && typeof doc.draw === "function") {
      const drawn = await doc.draw({ displayChat: true, rollMode });
      const rollTotal = drawn?.roll?.total ?? 0;
      const resultDoc = drawn?.results?.[0];
      const text =
        resultDoc?.description ||
        resultDoc?.text ||
        resultDoc?.name ||
        resolveTableEntry(tableDef, rollTotal)?.text ||
        "";
      return { table: tableDef, rollTotal, text };
    }

    const roll = CPRRolls.CPRRoll.create(tableDef.name, tableDef.formula);
    await roll.roll();
    const matched = resolveTableEntry(tableDef, roll.resultTotal);
    const text = matched?.text ?? "";
    const content = `<div class="cpr-block">
      <p><strong>${tableDef.name}</strong> (${tableDef.formula} → <strong>${roll.resultTotal}</strong>)</p>
      <p class="text-small">${text}</p>
    </div>`;
    const chatData = CPRChat.ChatDataSetup(content);
    if (whisper && game.user?.id) {
      chatData.whisper = [game.user.id];
    }
    await ChatMessage.create(chatData);
    return { table: tableDef, rollTotal: roll.resultTotal, text };
  }

  /**
   * Roll Motivation, Aggression, and Competence together for instant solo NPC generation.
   *
   * @param {{ whisper?: boolean }} [options]
   * @returns {Promise<{ motivation: object, aggression: object, competence: object }>}
   */
  static async rollNpcProfile({ whisper = false } = {}) {
    const rollOne = async (id) => {
      const def = findSpmTable(id);
      const r = CPRRolls.CPRRoll.create(def.name, def.formula);
      await r.roll();
      const matched = resolveTableEntry(def, r.resultTotal);
      return {
        table: def,
        rollTotal: r.resultTotal,
        text: matched?.text ?? "",
      };
    };

    const [motivation, aggression, competence] = await Promise.all([
      rollOne("npc_motivation"),
      rollOne("npc_aggression"),
      rollOne("npc_competence"),
    ]);

    const content = `<div class="cpr-block">
      <p><strong>${SystemUtils.Localize("CPR.solo.quickNpcProfile")}</strong></p>
      <p class="text-small"><strong>Motivation (${motivation.rollTotal}):</strong> ${motivation.text}</p>
      <p class="text-small"><strong>Aggression (${aggression.rollTotal}):</strong> ${aggression.text}</p>
      <p class="text-small"><strong>Competence (${competence.rollTotal}):</strong> ${competence.text}</p>
    </div>`;
    const chatData = CPRChat.ChatDataSetup(content);
    if (whisper && game.user?.id) {
      chatData.whisper = [game.user.id];
    }
    await ChatMessage.create(chatData);

    return { motivation, aggression, competence };
  }
}

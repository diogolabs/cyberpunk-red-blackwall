import CPR from "../system/config.js";
import { EXPORT_CODE_REGEX, fetchCharacterByCode } from "./firebase.js";
import { updateLifepath } from "./lifepath.js";
import { updateSkills } from "./skills.js";
import { importItemsV1, importItemsV2 } from "./items.js";
import { updateStats } from "./stats.js";

const CHARACTER_TYPE_MAP = {
  0: "Character",
  1: "NPC",
};

const isV2Character = (character) => character?.version === 2;

const getCharacterType = (character) =>
  isV2Character(character)
    ? character.characterType
    : CHARACTER_TYPE_MAP[character.character_type_id];

/**
 * Import parsed Companion App character data into a `character` or `mook` Actor.
 *
 * @param {object} data
 * @param {Actor} actor
 * @param {object} [options]
 * @param {boolean} [options.interactive=true]
 * @returns {Promise<{ importedItems: number, skippedItems: Array<string>, missingSkills: Array<string> }>}
 */
export async function importCharacter(
  data,
  actor,
  { interactive = true } = {},
) {
  if (actor.type !== "character" && actor.type !== "mook") {
    throw new Error(game.i18n.localize("CPR.importer.error.unsupportedActor"));
  }

  const isV2 = isV2Character(data);
  await updateLifepath(data, actor);
  const { missing: missingSkills } = await updateSkills(data, actor, isV2);
  const itemSummary = isV2
    ? await importItemsV2(data, actor, { interactive })
    : await importItemsV1(data, actor);

  // Apply stats last so imported Humanity/Empathy reflect the Companion snapshot.
  await updateStats(data, actor, isV2);

  return {
    importedItems: itemSummary.imported,
    skippedItems: itemSummary.skipped,
    missingSkills,
  };
}

/**
 * Native ApplicationV2 dialog for importing characters from cyberpunkred.com
 * using the 6-character export code and the system's built-in item index.
 */
export class CPRCompanionImporterApp extends foundry.applications.api.HandlebarsApplicationMixin(
  foundry.applications.api.ApplicationV2,
) {
  static DEFAULT_OPTIONS = {
    id: "cpr-companion-importer",
    classes: ["cpr", "cpr-companion-importer"],
    window: {
      title: "CPR.importer.title",
      icon: "fas fa-cloud-arrow-down",
      resizable: false,
    },
    position: {
      width: 460,
      height: "auto",
    },
    actions: {
      runImport: CPRCompanionImporterApp.#onRunImport,
      cancel: CPRCompanionImporterApp.#onCancel,
    },
  };

  static PARTS = {
    form: {
      template: `systems/${CPR.systemId}/templates/dialog/cpr-companion-importer.hbs`,
    },
  };

  #actor;

  #characterData = null;

  #debounceTimer = null;

  #lastCode = "";

  #busy = false;

  constructor(actor, options = {}) {
    super(options);
    this.#actor = actor;
  }

  async _prepareContext() {
    return {
      actorName: this.#actor?.name ?? "",
      actorType: this.#actor?.type ?? "",
    };
  }

  _onRender() {
    const input = this.element.querySelector(".cpr-importer-code");
    if (!input) return;
    input.focus();
    input.addEventListener("input", (event) => {
      const code = String(event.target.value ?? "")
        .trim()
        .toUpperCase();
      if (event.target.value !== code) {
        event.target.value = code;
      }
      this.#scheduleLookup(code);
    });
  }

  #scheduleLookup(code) {
    clearTimeout(this.#debounceTimer);
    if (code === this.#lastCode) return;
    this.#lastCode = code;
    this.#characterData = null;
    this.#setImportEnabled(false);

    if (!code) {
      this.#setStatus("", false);
      return;
    }
    if (!EXPORT_CODE_REGEX.test(code)) {
      this.#setStatus(
        game.i18n.localize("CPR.importer.status.invalidCode"),
        true,
      );
      return;
    }

    this.#setStatus(game.i18n.localize("CPR.importer.status.loading"), false);
    this.#debounceTimer = setTimeout(async () => {
      try {
        const data = await fetchCharacterByCode(code);
        if (this.#lastCode !== code) return;
        this.#characterData = data;
        const typeLabel = getCharacterType(data) || "Character";
        this.#setStatus(
          game.i18n.format("CPR.importer.status.ready", {
            type: typeLabel,
            name: data.handle || data.name || code,
          }),
          false,
        );
        this.#setImportEnabled(true);
      } catch (error) {
        if (this.#lastCode !== code) return;
        this.#setStatus(error.message || String(error), true);
        this.#setImportEnabled(false);
      }
    }, 400);
  }

  #setStatus(message, isError) {
    const statusEl = this.element?.querySelector(".cpr-importer-status");
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.toggle("is-error", Boolean(isError));
  }

  #setImportEnabled(enabled) {
    const button = this.element?.querySelector('[data-action="runImport"]');
    if (button) button.disabled = !enabled || this.#busy;
  }

  static async #onRunImport() {
    if (this.#busy || !this.#characterData) return;
    this.#busy = true;
    this.#setImportEnabled(false);
    const interactive = Boolean(
      this.element?.querySelector('input[name="interactive"]')?.checked,
    );
    const name = this.#characterData.handle || this.#characterData.name;
    this.#setStatus(
      game.i18n.format("CPR.importer.status.importing", { name }),
      false,
    );

    try {
      const summary = await importCharacter(this.#characterData, this.#actor, {
        interactive,
      });
      ui.notifications.info(
        game.i18n.format("CPR.importer.notify.done", {
          name,
          count: summary.importedItems,
        }),
      );
      if (summary.skippedItems.length > 0) {
        ui.notifications.warn(
          game.i18n.format("CPR.importer.notify.skipped", {
            items: summary.skippedItems.join(", "),
          }),
        );
      }
      await this.close();
    } catch (error) {
      ui.notifications.error(
        game.i18n.format("CPR.importer.notify.failed", { name }),
      );
      this.#setStatus(error.message || String(error), true);
      this.#busy = false;
      this.#setImportEnabled(true);
    }
  }

  static async #onCancel() {
    await this.close();
  }

  async close(options) {
    clearTimeout(this.#debounceTimer);
    return super.close(options);
  }
}

/**
 * Open the Companion Importer dialog for an Actor.
 *
 * @param {Actor} actor
 * @returns {CPRCompanionImporterApp|undefined}
 */
export function open(actor) {
  const target =
    actor ??
    canvas?.tokens?.controlled?.[0]?.actor ??
    game.user.character ??
    null;
  if (!target) {
    ui.notifications.warn(game.i18n.localize("CPR.importer.error.noActor"));
    return undefined;
  }
  const app = new CPRCompanionImporterApp(target);
  app.render(true);
  return app;
}

const CPRCompanionImporter = {
  open,
  importCharacter,
  CPRCompanionImporterApp,
};

export default CPRCompanionImporter;

import CPR from "../system/config.js";
import CPRBrowserIndex from "../apps/browser/cpr-browser-index.js";
import {
  mapCompanionType,
  normalizeItemName,
  resolveExactEntry,
  searchIndexEntries,
} from "./item-matching.js";

export {
  extractItemName,
  isExactMatch,
  mapCompanionType,
  normalizeAmmunitionQualifier,
  normalizeItemName,
  removeBrand,
  resolveExactEntry,
  searchIndexEntries,
} from "./item-matching.js";

/**
 * Native ApplicationV2 picker dialog replacing Quick Insert when an imported
 * Companion item does not have a single exact match in the index.
 */
export class CPRImporterItemPicker extends foundry.applications.api.HandlebarsApplicationMixin(
  foundry.applications.api.ApplicationV2,
) {
  static DEFAULT_OPTIONS = {
    id: "cpr-importer-item-picker",
    classes: ["cpr", "cpr-importer-picker"],
    window: {
      title: "CPR.importer.picker.title",
      resizable: true,
    },
    position: {
      width: 520,
      height: 520,
    },
    actions: {
      pickItem: CPRImporterItemPicker.#onPickItem,
      skipItem: CPRImporterItemPicker.#onSkipItem,
    },
  };

  static PARTS = {
    body: {
      template: `systems/${CPR.systemId}/templates/dialog/cpr-importer-item-picker.hbs`,
    },
  };

  #entries;

  #requestedName;

  #preferredType;

  #query;

  #resolve;

  #settled = false;

  constructor({ entries, requestedName, preferredType, resolve }) {
    super({});
    this.#entries = entries;
    this.#requestedName = requestedName;
    this.#preferredType = preferredType;
    this.#query = requestedName;
    this.#resolve = resolve;
  }

  async _prepareContext() {
    const results = searchIndexEntries(
      this.#entries,
      this.#query,
      this.#preferredType,
    ).slice(0, 50);
    return {
      requestedName: this.#requestedName,
      preferredType: this.#preferredType,
      query: this.#query,
      results,
    };
  }

  _onRender() {
    const input = this.element.querySelector(".cpr-importer-picker-search");
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
      input.addEventListener("input", (event) => {
        this.#query = event.target.value;
        this.#renderListOnly();
      });
    }
  }

  #renderListOnly() {
    const list = this.element.querySelector(".cpr-importer-picker-list");
    if (!list) return;
    const results = searchIndexEntries(
      this.#entries,
      this.#query,
      this.#preferredType,
    ).slice(0, 50);
    if (!results.length) {
      list.innerHTML = `<li class="cpr-importer-picker-empty">${game.i18n.localize("CPR.importer.picker.noMatches")}</li>`;
      return;
    }
    list.innerHTML = results
      .map(
        (item) => `
      <li class="cpr-importer-picker-row" data-action="pickItem" data-uuid="${foundry.utils.escapeHTML(item.uuid)}">
        <img src="${foundry.utils.escapeHTML(item.img || "icons/svg/item-bag.svg")}" alt="" />
        <div class="cpr-importer-picker-info">
          <span class="cpr-importer-picker-name">${foundry.utils.escapeHTML(item.name)}</span>
          <span class="cpr-importer-picker-meta">${foundry.utils.escapeHTML(item.type)} · ${foundry.utils.escapeHTML(item.sourceLabel)}</span>
        </div>
      </li>`,
      )
      .join("");
  }

  static async #onPickItem(event, target) {
    const { uuid } = target.dataset;
    const picked = this.#entries.find((e) => e.uuid === uuid) ?? null;
    this.#finish(picked);
  }

  static async #onSkipItem() {
    this.#finish(null);
  }

  #finish(value) {
    if (this.#settled) return;
    this.#settled = true;
    this.#resolve(value);
    this.close();
  }

  async close(options) {
    if (!this.#settled) {
      this.#settled = true;
      this.#resolve(null);
    }
    return super.close(options);
  }

  /**
   * Prompt the user to pick an index entry manually, or skip it.
   *
   * @param {object} options
   * @returns {Promise<object|null>}
   */
  static prompt(options) {
    return new Promise((resolve) => {
      const app = new CPRImporterItemPicker({ ...options, resolve });
      app.render(true);
    });
  }
}

/**
 * Resolve a Companion item against the native CPRBrowserIndex, falling back to
 * the interactive ApplicationV2 picker when `interactive` is enabled.
 *
 * @param {string} itemName
 * @param {string} itemType
 * @param {object} [options]
 * @param {Array<object>} [options.entries]
 * @param {boolean} [options.interactive=true]
 * @returns {Promise<object|null>}
 */
export async function resolveCompanionItem(
  itemName,
  itemType,
  { entries, interactive = true } = {},
) {
  const indexEntries = entries ?? (await CPRBrowserIndex.getEntries("Item"));
  const exact = resolveExactEntry(indexEntries, itemName, itemType);
  if (exact) return exact;
  if (!interactive) return null;

  return CPRImporterItemPicker.prompt({
    entries: indexEntries,
    requestedName: normalizeItemName(itemName, itemType),
    preferredType: mapCompanionType(itemType),
  });
}

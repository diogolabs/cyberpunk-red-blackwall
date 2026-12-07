import CPR from "../../system/config.js";
import SystemUtils from "../../utils/cpr-systemUtils.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

const CEMK_FEATURE_KEYS = [
  "cemkNeuroport",
  "cemkFirearms",
  "cemkQuickhacking",
  "cemkHumanityRules",
  "cemkRoleTweaks",
];

/**
 * Campaign Era & CEMK (2070s) settings window, opened from `eraSettingsMenu`
 * in system settings. Lets GMs pick the base era (2045 Core vs 2070s CEMK) and
 * fine-tune individual CEMK rule modules for hybrid campaigns.
 */
export default class CPREraSettings extends HandlebarsApplicationMixin(
  ApplicationV2,
) {
  /** @inheritDoc */
  static DEFAULT_OPTIONS = {
    id: "cpr-era-config",
    classes: ["cpr"],
    tag: "form",
    position: {
      width: 560,
      height: "auto",
    },
    window: {
      icon: "fa-solid fa-microchip",
      contentClasses: ["standard-form"],
      title: "CPR.settings.eraMenu.title",
      resizable: false,
    },
    form: {
      handler: CPREraSettings.#onSubmit,
      closeOnSubmit: true,
    },
  };

  /** @inheritDoc */
  static PARTS = {
    form: {
      template: `systems/${CPR.systemId}/templates/apps/settings/era-settings.hbs`,
    },
    footer: {
      template: "templates/generic/form-footer.hbs",
    },
  };

  get title() {
    return `${game.system.title}: ${SystemUtils.Localize(
      this.options.window.title,
    )}`;
  }

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.campaignEra = game.settings.get(game.system.id, "campaignEra");
    context.eraChoices = CPR.campaignEras;
    for (const key of CEMK_FEATURE_KEYS) {
      context[key] = game.settings.get(game.system.id, key);
    }
    context.buttons = [
      { type: "submit", icon: "fas fa-floppy-disk", label: "SETTINGS.Save" },
    ];
    return context;
  }

  /** @override */
  _onRender(context, options) {
    super._onRender(context, options);
    const eraSelect = this.element?.querySelector('select[name="campaignEra"]');
    if (!eraSelect) return;
    eraSelect.addEventListener("change", (event) => {
      const enableAll = event.target.value === "2070s";
      for (const key of CEMK_FEATURE_KEYS) {
        const input = this.element.querySelector(`input[name="${key}"]`);
        if (input) input.checked = enableAll;
      }
    });
  }

  /**
   * Persist era and individual CEMK feature settings.
   *
   * @this {CPREraSettings}
   * @param {SubmitEvent} event
   * @param {HTMLFormElement} form
   * @param {FormDataExtended} formData
   */
  static async #onSubmit(event, form, formData) {
    event.preventDefault();
    const data = formData.object;
    await game.settings.set(
      game.system.id,
      "campaignEra",
      data.campaignEra === "2070s" ? "2070s" : "2045",
    );
    for (const key of CEMK_FEATURE_KEYS) {
      await game.settings.set(game.system.id, key, Boolean(data[key]));
    }
    SystemUtils.DisplayMessage(
      "notify",
      SystemUtils.Localize("CPR.settings.eraMenu.updated"),
    );
  }
}

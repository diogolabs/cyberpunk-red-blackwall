import CPRCharacterActorSheet from "./cpr-character-sheet.js";
import CPR from "../../system/config.js";
import {
  COMPANION_TABS,
  computeCompanionVitals,
  isMobileViewport,
  resolveCompanionTab,
} from "./companion-sheet-utils.js";

const { Tabs } = foundry.applications.ux;

/**
 * Mobile-first, Cyberpunk RED Companion-inspired character sheet.
 * Inherits all combat, skill, cyberware, CEMK, and ledger mechanics from
 * `CPRCharacterActorSheet` while replacing the fixed 3-pane grid with a single
 * unified tab bar, responsive cards, and automatic full-screen mode on mobile
 * viewports (`<= 768px`).
 *
 * @extends {CPRCharacterActorSheet}
 */
export default class CPRCompanionCharacterSheet extends CPRCharacterActorSheet {
  /** @inheritDoc */
  static DEFAULT_OPTIONS = {
    classes: ["cpr", "actor", "cpr-companion-sheet"],
    position: {
      width: 820,
      height: 760,
    },
    window: {
      controls: [
        {
          action: "toggleMobileFullscreen",
          icon: "fas fa-expand",
          label: "CPR.companionSheet.toggleFullscreen",
        },
      ],
    },
    actions: {
      toggleMobileFullscreen() {
        this._toggleMobileFullscreen();
      },
    },
  };

  /** @inheritDoc */
  static PARTS = {
    form: {
      template: `systems/${CPR.systemId}/templates/actor/cpr-companion-character-sheet.hbs`,
      scrollable: [".companion-body"],
    },
  };

  #activeTab = "overview";

  #manualFullscreen = false;

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.companionTabs = COMPANION_TABS;
    context.activeCompanionTab = resolveCompanionTab(this.#activeTab);
    context.companionVitals = computeCompanionVitals(this.actor);
    context.isMobileFullscreen =
      this.#manualFullscreen || isMobileViewport(window?.innerWidth);
    return context;
  }

  /** @override */
  _onRender(context, options) {
    super._onRender(context, options);
    const root = this.element;
    if (!root) return;

    this.#syncFullscreenClass();

    if (root.querySelector(".companion-nav-tabs")) {
      new Tabs({
        navSelector: ".companion-nav-tabs",
        contentSelector: ".companion-tab-panels",
        initial: resolveCompanionTab(this.#activeTab),
        callback: (_event, _tabs, active) => {
          this.#activeTab = resolveCompanionTab(active);
        },
      }).bind(root);
    }

    this._on(".companion-nav-tabs a", "click", () => {
      if (this.#activeTab !== "skills" && this.#activeTab !== "gear") {
        this._clearContentFilter();
      }
    });
  }

  /**
   * Toggle manual fullscreen app mode (useful on tablets and small laptops).
   */
  _toggleMobileFullscreen() {
    this.#manualFullscreen = !this.#manualFullscreen;
    this.#syncFullscreenClass();
  }

  #syncFullscreenClass() {
    const appEl = this.element;
    if (!appEl) return;
    const active =
      this.#manualFullscreen || isMobileViewport(window?.innerWidth);
    appEl.classList.toggle("cpr-mobile-fullscreen", active);
  }
}

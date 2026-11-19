/**
 * Compatibility helpers bridging Foundry VTT v13 and v14 API differences.
 *
 * Centralizes version checks and document shape abstractions (notably
 * ActiveEffect V2 moving `changes` to `system.changes` and removing
 * `CONFIG.ActiveEffect.legacyTransferral` in v14, plus Ruler/TextEditor
 * helpers) so the rest of the system stays version-agnostic.
 */
export default class FoundryCompat {
  /**
   * Return the active Foundry VTT major generation (defaults to 13 in unit tests).
   *
   * @returns {number}
   */
  static getGeneration() {
    const gen = Number(globalThis.game?.release?.generation);
    return Number.isFinite(gen) && gen > 0 ? gen : 13;
  }

  /**
   * Whether the runtime is Foundry VTT v14 or newer.
   *
   * @returns {boolean}
   */
  static isV14() {
    return this.getGeneration() >= 14;
  }

  /**
   * Read an ActiveEffect's changes array across v13 (`effect.changes`) and
   * v14 (`effect.system.changes`). Works on both Document instances and plain
   * serialized objects.
   *
   * @param {object|null|undefined} effect
   * @returns {Array<object>}
   */
  static getEffectChanges(effect) {
    if (!effect) return [];
    if (Array.isArray(effect.system?.changes)) {
      return effect.system.changes;
    }
    if (Array.isArray(effect.changes)) {
      return effect.changes;
    }
    return [];
  }

  /**
   * Return the dot-path where an ActiveEffect stores its `changes` array for
   * form inputs and `Document#update` payloads (`"system.changes"` on v14,
   * `"changes"` on v13).
   *
   * @param {object|null|undefined} effect
   * @returns {"system.changes"|"changes"}
   */
  static getEffectChangesPath(effect) {
    if (Array.isArray(effect?.system?.changes)) {
      return "system.changes";
    }
    if (Array.isArray(effect?.changes)) {
      return "changes";
    }
    return this.isV14() ? "system.changes" : "changes";
  }

  /**
   * Return a cloned copy of an ActiveEffect's changes array ready for mutation
   * before calling `effect.update(...)`.
   *
   * @param {object|null|undefined} effect
   * @returns {Array<object>}
   */
  static cloneEffectChanges(effect) {
    const source =
      typeof effect?.toObject === "function" ? effect.toObject() : effect;
    return this.getEffectChanges(source).map((change) => ({ ...change }));
  }

  /**
   * Build the update fragment `{ [changesPath]: changes }` for an ActiveEffect.
   *
   * @param {object|null|undefined} effect
   * @param {Array<object>} changes
   * @returns {object}
   */
  static buildEffectChangesUpdate(effect, changes) {
    return { [this.getEffectChangesPath(effect)]: changes };
  }

  /**
   * Return the numeric ADD mode constant safely across v13 and v14.
   *
   * @returns {number}
   */
  static getAddChangeMode() {
    return globalThis.CONST?.ACTIVE_EFFECT_MODES?.ADD ?? 2;
  }

  /**
   * Read the suppression flag on an ActiveEffect without assuming `effect.system`
   * is a plain object (in v14 `effect.system` is a DataModel).
   *
   * @param {object|null|undefined} effect
   * @returns {boolean}
   */
  static isEffectSuppressed(effect) {
    if (!effect) return false;
    if (typeof effect._cprSuppressed === "boolean") {
      return effect._cprSuppressed;
    }
    if (typeof effect.isSuppressed === "boolean") {
      return effect.isSuppressed;
    }
    return Boolean(effect.system?.isSuppressed);
  }

  /**
   * Store the runtime suppression state on an ActiveEffect in a v13/v14-safe way.
   *
   * @param {object|null|undefined} effect
   * @param {boolean} suppressed
   */
  static setEffectSuppressed(effect, suppressed) {
    if (!effect) return;
    const value = Boolean(suppressed);
    effect._cprSuppressed = value;
    if (effect.system && typeof effect.system === "object") {
      try {
        effect.system.isSuppressed = value;
      } catch {
        // v14 frozen/sealed DataModels may reject unknown runtime properties.
      }
    }
  }

  /**
   * Resolve Foundry's TextEditor implementation without triggering v13/v14
   * deprecation warnings.
   *
   * @returns {object}
   */
  static getTextEditor() {
    return (
      globalThis.foundry?.applications?.ux?.TextEditor?.implementation ??
      globalThis.TextEditor
    );
  }

  /**
   * Apply `CONFIG.ActiveEffect.legacyTransferral = false` only on generations
   * where the flag still exists (removed in v14).
   */
  static disableLegacyEffectTransferral() {
    if (
      !this.isV14() &&
      globalThis.CONFIG?.ActiveEffect &&
      "legacyTransferral" in globalThis.CONFIG.ActiveEffect
    ) {
      globalThis.CONFIG.ActiveEffect.legacyTransferral = false;
    }
  }
}

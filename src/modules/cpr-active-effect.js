import CPRActor from "./actor/cpr-actor.js";
import FoundryCompat from "./utils/foundry-compat.js";

/**
 * Extend the base ActiveEffect class to implement system-specific logic across
 * Foundry VTT v13 and v14.
 * @extends {ActiveEffect}
 */
export default class CPRActiveEffect extends ActiveEffect {
  /**
   * Initialize runtime suppression tracking without overwriting Foundry v14's
   * ActiveEffect `system` DataModel.
   *
   * @constructor
   * @param {*} object - the Foundry object data for an Active Effect
   * @param {*} options - The Foundry options for an Active Effect
   */
  constructor(object = {}, options = {}) {
    super(object, options);
    this._cprSuppressed = false;
    if (!this.system) {
      this.system = {
        isSuppressed: false,
      };
    } else {
      FoundryCompat.setEffectSuppressed(this, false);
    }
  }

  /**
   * Runtime suppression state of this effect (v13 & v14 compatible).
   *
   * @returns {boolean}
   */
  get isSuppressed() {
    return FoundryCompat.isEffectSuppressed(this);
  }

  /**
   * Version-agnostic accessor for the effect's changes array (`changes` on v13,
   * `system.changes` on v14).
   *
   * @returns {Array<object>}
   */
  get cprChanges() {
    return FoundryCompat.getEffectChanges(this);
  }

  /**
   * Convenience getter for retrieving how an effect is "used", this is actually stored
   * on the item providing the effect.
   *
   * XXX: LOGGER calls do not work in this getter. I don't know why; use console.
   */
  get usage() {
    const item = this.parent;
    if (!item) return null;
    return item.system.usage;
  }

  /**
   * set the key category for a mod
   *
   * @param {Number} num - the index of the mod in the changes array
   * @param {String} category - the key category value to set
   */
  async setModKeyCategory(num, category) {
    await this.setFlag(game.system.id, `changes.cats.${num}`, category);
  }

  /**
   * Check if this effect is suppressed before applying it. Taken from the 5E code in
   * active-effect.js.
   *
   * @override
   * @param {CPRActor} actor - who's getting the active effect?
   * @param {Object} change - the change to apply from an effect
   * @returns null if this is suppressed, apply() otherwise
   */
  apply(actor, change) {
    if (FoundryCompat.isEffectSuppressed(this)) return null;
    return super.apply(actor, change);
  }

  /**
   * Determine if this effect is suppressed because of some game mechanic, like the item is not equipped.
   * This was mostly copied from the dnd5e module in active-effect.js.
   *
   * Warning: If errors are thrown in this method, they'll show up early on loading Foundry,
   * and break basic functionality, for example, in actor.getData.
   *
   * @returns nothing, it only sets the isSuppressed property (it's a mutator)
   */
  determineSuppression() {
    FoundryCompat.setEffectSuppressed(this, false);
    if (this.disabled) return;
    const doc = this.parent;
    if (!doc) return; // happens on item delete
    if (doc instanceof CPRActor) return; // we never suppress actor effects
    FoundryCompat.setEffectSuppressed(this, doc.areEffectsSuppressed());
  }
}

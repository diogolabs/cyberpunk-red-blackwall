import BaseMigrationScript from "../base-migration-script.js";

/**
 * Backfill default CEMK (2070s) fields onto existing attackable items, upgrades,
 * cyberware, and programs so legacy 2045 worlds migrate cleanly without altering
 * existing stats or behavior.
 */
export default class CemkFieldsMigration extends BaseMigrationScript {
  static version = 51;

  static name = "Item: Add CEMK (2070s) schema fields";

  static documentFilters = {
    Item: {
      types: ["cyberware", "itemUpgrade", "program"],
      mixins: ["attackable"],
    },
    Actor: { types: [], mixins: [] },
  };

  /** @inheritdoc */
  async updateItem(itemData) {
    if (
      itemData.type === "weapon" ||
      itemData.type === "cyberware" ||
      itemData.type === "itemUpgrade"
    ) {
      if (!foundry.utils.hasProperty(itemData, "system.firearmType")) {
        foundry.utils.setProperty(itemData, "system.firearmType", "");
      }
      if (!foundry.utils.hasProperty(itemData, "system.isCharged")) {
        foundry.utils.setProperty(itemData, "system.isCharged", false);
      }
      if (!foundry.utils.hasProperty(itemData, "system.ammoPerShot")) {
        foundry.utils.setProperty(itemData, "system.ammoPerShot", 1);
      }
    }

    if (itemData.type === "itemUpgrade") {
      if (!foundry.utils.hasProperty(itemData, "system.rebuildType")) {
        foundry.utils.setProperty(itemData, "system.rebuildType", "");
      }
    }

    if (itemData.type === "cyberware") {
      if (!foundry.utils.hasProperty(itemData, "system.exemptMaxHumanity")) {
        foundry.utils.setProperty(itemData, "system.exemptMaxHumanity", false);
      }
      if (!foundry.utils.hasProperty(itemData, "system.cemkArchetype")) {
        foundry.utils.setProperty(itemData, "system.cemkArchetype", "");
      }
    }

    if (itemData.type === "program") {
      if (!foundry.utils.hasProperty(itemData, "system.quickhackId")) {
        foundry.utils.setProperty(itemData, "system.quickhackId", "");
      }
      if (!foundry.utils.hasProperty(itemData, "system.quickhackTier")) {
        foundry.utils.setProperty(itemData, "system.quickhackTier", "");
      }
      if (!foundry.utils.hasProperty(itemData, "system.quickhackDv")) {
        foundry.utils.setProperty(itemData, "system.quickhackDv", 0);
      }
    }
  }
}

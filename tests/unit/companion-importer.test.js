import { describe, expect, it } from "vitest";
import {
  fetchCharacterByCode,
  parseFirebase,
} from "../../src/modules/importer/firebase.js";
import { extractStats } from "../../src/modules/importer/stats.js";
import { resolveSkillEntries } from "../../src/modules/importer/skills.js";
import { buildLifepathUpdate } from "../../src/modules/importer/lifepath.js";
import {
  extractItemName,
  isExactMatch,
  normalizeAmmunitionQualifier,
  normalizeItemName,
  removeBrand,
  resolveExactEntry,
  searchIndexEntries,
} from "../../src/modules/importer/item-matching.js";

describe("Companion Importer (native, zero Quick Insert)", () => {
  it("unwraps nested Firestore REST value envelopes", () => {
    const parsed = parseFirebase({
      name: { stringValue: "V" },
      version: { integerValue: "2" },
      active: { booleanValue: true },
      rating: { floatValue: "4.5" },
      tags: { arrayValue: { values: [{ stringValue: "solo" }] } },
      stats: {
        mapValue: {
          fields: { Reflexes: { integerValue: "8" } },
        },
      },
    });

    expect(parsed).toEqual({
      name: "V",
      version: 2,
      active: true,
      rating: 4.5,
      tags: ["solo"],
      stats: { Reflexes: 8 },
    });
  });

  it("validates export codes and handles errors from both Firestore endpoints", async () => {
    await expect(fetchCharacterByCode("BAD")).rejects.toThrow(
      /Invalid export code/,
    );

    const failingFetch = async (url) => ({
      json: async () =>
        url.includes("code_to_character")
          ? { fields: { character_uuid: { stringValue: "char-123" } } }
          : { error: { message: "Character not found" } },
    });

    await expect(fetchCharacterByCode("ABC123", failingFetch)).rejects.toThrow(
      "Character not found",
    );
  });

  it("extracts V1 and V2 stats cleanly", () => {
    expect(
      extractStats({ stat: [{ stat_type_id: 1, points: 8 }] }, false),
    ).toEqual([["ref", 8]]);
    expect(extractStats({ stats: { Reflexes: 8, Cool: 6 } }, true)).toEqual([
      ["ref", 8],
      ["cool", 6],
    ]);
  });

  it("resolves V2 skills while filtering blocked role-ability skills", () => {
    const resolved = resolveSkillEntries(
      { skills: { Handgun: 6, MedicalTech: 4, WardrobeAndStyle: 3 } },
      true,
    );
    expect(resolved).toEqual([
      { rawName: "Handgun", skillName: "Handgun", level: 6 },
      { rawName: "WardrobeAndStyle", skillName: "Wardrobe & Style", level: 3 },
    ]);
  });

  it("builds lifepath updates for PlayerCharacters and notes for NPCs", () => {
    const pc = buildLifepathUpdate({
      characterType: "PlayerCharacter",
      handle: "Johnny",
      name: "Silverhand",
      personality: "Rebellious",
      identifyingFeatures: "Hairstyle\nLong black",
      background: "Life Goals\nBurn Corpo Shit",
      contacts: {
        c1: { name: "Rogue", relationship: "romance", details: "Fixer" },
      },
    });
    expect(pc.name).toBe("Johnny (Silverhand)");
    expect(pc.system.lifepath.hairStyle).toBe("Long black");
    expect(pc.system.lifepath.lifeGoals).toBe("Burn Corpo Shit");
    expect(pc.system.lifepath.tragicLoveAffairs).toContain("Rogue");

    const npc = buildLifepathUpdate({
      characterType: "NPC",
      handle: "Gonk",
      name: "Maelstrom",
      personality: "Hostile",
    });
    expect(npc.system.information.alias).toBe("Gonk");
    expect(npc.system.information.notes).toContain("Hostile");
  });

  it("normalizes and resolves Companion items against a native CPRBrowserIndex snapshot", () => {
    expect(extractItemName({ type: "SelfICE" })).toBe("Self-ICE");
    expect(extractItemName({ type: "HeavyPistol", quality: "Excellent" })).toBe(
      "Heavy Pistol (Excellent)",
    );
    expect(normalizeItemName("Light Armorjack Helmet", "armor")).toBe(
      "Light Armorjack (Head)",
    );
    expect(normalizeAmmunitionQualifier("Armor Piercing Rifle")).toBe(
      "Rifle (Armor Piercing)",
    );
    expect(removeBrand("Militech Heavy Pistol")).toBe("Heavy Pistol");
    expect(
      isExactMatch("Light Armorjack (Body)", "Light Armorjack Armor", "armor"),
    ).toBe(true);

    const mockIndex = [
      {
        uuid: "Compendium.cyberpunk-red-blackwall.core_weapons.Item.1",
        name: "Heavy Pistol",
        type: "weapon",
        source: "cyberpunk-red-blackwall.core_weapons",
        sourceLabel: "Weapons",
      },
      {
        uuid: "Compendium.cyberpunk-red-blackwall.core_ammo.Item.2",
        name: "Rifle (Armor-Piercing)",
        type: "ammo",
        source: "cyberpunk-red-blackwall.core_ammo",
        sourceLabel: "Ammo",
      },
      {
        uuid: "Compendium.cyberpunk-red-blackwall.core_armor.Item.3",
        name: "Light Armorjack (Body)",
        type: "armor",
        source: "cyberpunk-red-blackwall.core_armor",
        sourceLabel: "Armor",
      },
    ];

    expect(
      resolveExactEntry(mockIndex, "Militech Heavy Pistol", "weapon")?.uuid,
    ).toBe(mockIndex[0].uuid);
    expect(
      resolveExactEntry(mockIndex, "Armor Piercing Rifle", "ammunition")?.uuid,
    ).toBe(mockIndex[1].uuid);
    expect(
      resolveExactEntry(mockIndex, "Light Armorjack Body", "armor")?.uuid,
    ).toBe(mockIndex[2].uuid);

    const search = searchIndexEntries(mockIndex, "pistol", "weapon");
    expect(search[0].name).toBe("Heavy Pistol");
  });
});

import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  SPM_CATEGORIES,
  SPM_TABLES,
  SPM_TABLES_BY_ID,
} from "../../src/modules/solo/data/spm-tables-data.js";
import {
  findSpmTable,
  getDieSides,
  getTablesByCategory,
  resolveTableEntry,
  rollSpmTablePure,
  SPM_PACK_ID,
} from "../../src/modules/solo/cpr-single-player.js";

describe("Single Player Mode+ Catalog & Rollers", () => {
  it("contains all 22 tables across 6 categories matching the DLC layout", () => {
    expect(SPM_CATEGORIES).toHaveLength(6);
    expect(SPM_TABLES).toHaveLength(22);
    expect(Object.keys(SPM_TABLES_BY_ID)).toHaveLength(22);

    const counts = SPM_TABLES.reduce((acc, table) => {
      acc[table.category] = (acc[table.category] ?? 0) + 1;
      return acc;
    }, {});

    expect(counts).toEqual({
      character: 6,
      encounter: 4,
      thing: 3,
      atmosphere: 3,
      mechanical: 4,
      medical: 2,
    });
  });

  it("has contiguous, gap-free die ranges covering 1..N for every table", () => {
    for (const table of SPM_TABLES) {
      const sides = getDieSides(table.formula);
      expect(sides, `${table.id} die sides`).toBeGreaterThanOrEqual(6);

      let expectedNext = 1;
      for (const [min, max, text] of table.entries) {
        expect(min, `${table.id} range start`).toBe(expectedNext);
        expect(max, `${table.id} range end`).toBeGreaterThanOrEqual(min);
        expect(text.trim().length, `${table.id} entry text`).toBeGreaterThan(0);
        expectedNext = max + 1;
      }
      expect(expectedNext - 1, `${table.id} covers up to ${sides}`).toBe(sides);
    }
  });

  it("normalizes Medical Symptoms to 1d6 with 6 contiguous entries", () => {
    const symptoms = findSpmTable("medical_symptoms");
    expect(symptoms).not.toBeNull();
    expect(symptoms.formula).toBe("1d6");
    expect(symptoms.entries).toHaveLength(6);
    expect(resolveTableEntry(symptoms, 6)?.text).toBe("Rash");
  });

  it("filters tables by category and search query", () => {
    expect(getTablesByCategory("all")).toHaveLength(22);
    expect(getTablesByCategory("encounter")).toHaveLength(4);
    expect(getTablesByCategory("all", "hot night").map((t) => t.id)).toEqual([
      "hot_night_in_city",
    ]);
    expect(
      getTablesByCategory("mechanical", "scatter").map((t) => t.id),
    ).toEqual(["scatter_table"]);
    expect(getTablesByCategory("medical", "nonexistent")).toHaveLength(0);
  });

  it("resolves deterministic rolls accurately across boundary values", () => {
    const low = rollSpmTablePure("npc_motivation", () => 0);
    expect(low.rollTotal).toBe(1);
    expect(low.text).toBe("Desire for wealth.");

    const high = rollSpmTablePure("npc_motivation", () => 0.9999);
    expect(high.rollTotal).toBe(10);
    expect(high.text).toBe("Personal egotism.");

    expect(rollSpmTablePure("unknown_table_id")).toBeNull();
    expect(SPM_PACK_ID).toBe("cyberpunk-red-blackwall.spm_tables");
  });

  it("has a matching YAML compendium RollTable file for every catalog table", () => {
    const packDir = path.resolve(process.cwd(), "src/packs/spm/tables");
    const yamlFiles = fs
      .readdirSync(packDir)
      .filter((file) => file.endsWith(".yaml"));
    expect(yamlFiles).toHaveLength(SPM_TABLES.length);
  });
});

import { describe, expect, it } from "vitest";
import CYBERPSYCHOSIS_DATA from "../../src/modules/cyberpsychosis/data/cyberpsychosis-data.js";
import {
  empFrom,
  findEntry,
  humanityPercent,
  readHumanity,
  resolveTier,
  stableOverrideTier,
  validateCyberpsychosisData,
} from "../../src/modules/cyberpsychosis/cpr-cyberpsychosis.js";

describe("Cyberpsychosis Flare (integrated)", () => {
  it("ships structurally valid tables and tiers with no gaps, overlaps, or broken rerolls", () => {
    expect(validateCyberpsychosisData(CYBERPSYCHOSIS_DATA)).toEqual([]);
  });

  it("computes EMP from Humanity per CPR core rules", () => {
    expect(empFrom(45)).toBe(4);
    expect(empFrom(20)).toBe(2);
    expect(empFrom(5)).toBe(1);
    expect(empFrom(1)).toBe(1);
    expect(empFrom(0)).toBe(0);
    expect(empFrom(-4)).toBe(0);
  });

  it("computes Humanity percentage against starting Humanity (EMP * 10)", () => {
    expect(humanityPercent(18, 60)).toBeCloseTo(30);
    expect(humanityPercent(60, 60)).toBe(100);
    expect(humanityPercent(-5, 60)).toBe(0);
    expect(humanityPercent(10, 0)).toBe(0);
  });

  it("resolves tiers in EMP core mode", () => {
    expect(
      resolveTier(
        { value: 35, max: 60, base: 60, emp: 3 },
        { ruleMode: "emp" },
      ),
    ).toBeNull();
    expect(
      resolveTier({ value: 25, max: 60, base: 60, emp: 2 }, { ruleMode: "emp" })
        ?.id,
    ).toBe(1);
    expect(
      resolveTier({ value: 15, max: 60, base: 60, emp: 1 }, { ruleMode: "emp" })
        ?.id,
    ).toBe(2);
    expect(
      resolveTier({ value: 0, max: 60, base: 60, emp: 0 }, { ruleMode: "emp" })
        ?.id,
    ).toBe(3);
    expect(
      resolveTier({ value: -1, max: 60, base: 60, emp: 0 }, { ruleMode: "emp" })
        ?.id,
    ).toBe(4);
  });

  it("resolves tiers in Humanity % mode", () => {
    expect(
      resolveTier(
        { value: 50, max: 60, base: 60, emp: 5 },
        { ruleMode: "percent" },
      )?.id,
    ).toBe(1);
    expect(
      resolveTier(
        { value: 30, max: 60, base: 60, emp: 3 },
        { ruleMode: "percent" },
      )?.id,
    ).toBe(2);
    expect(
      resolveTier(
        { value: 18, max: 18, base: 60, emp: 1 },
        { ruleMode: "percent" },
      )?.id,
    ).toBe(3);
    expect(
      resolveTier(
        { value: -2, max: 18, base: 60, emp: 0 },
        { ruleMode: "percent" },
      )?.id,
    ).toBe(4);
  });

  it("selects Tier 1 as the stable override tier", () => {
    expect(stableOverrideTier().id).toBe(1);
  });

  it("clamps out-of-range totals to the nearest table entry", () => {
    const psycho = CYBERPSYCHOSIS_DATA.tables.psycho;
    expect(findEntry(psycho, 0)?.range).toEqual([1, 1]);
    expect(findEntry(psycho, 99)?.range).toEqual([6, 6]);
  });

  it("reads Humanity metrics from a CPR actor", () => {
    const actor = {
      system: {
        stats: { emp: { max: 6 } },
        derivedStats: { humanity: { value: 18, max: 40 } },
      },
    };
    expect(readHumanity(actor)).toEqual({
      value: 18,
      max: 40,
      base: 60,
      emp: 1,
    });
  });
});

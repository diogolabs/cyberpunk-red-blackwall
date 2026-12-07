import { describe, expect, it } from "vitest";
import {
  buildCharacterSpec,
  calculateDerivedStats,
  generateHandle,
  generateLifepath,
  rollStatsForRole,
} from "../../src/modules/generator/cpr-character-generator.js";
import { ROLE_IDS } from "../../src/modules/generator/data/roles-data.js";

function createSeededRng(seed = 42) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe("CPRCharacterGenerator", () => {
  it("builds valid specs for all 10 Cyberpunk RED roles", () => {
    for (const role of ROLE_IDS) {
      const spec = buildCharacterSpec({
        role,
        rng: createSeededRng(101),
      });

      expect(spec.role).toBe(role);
      expect(spec.name.length).toBeGreaterThan(2);
      expect(spec.roleRank).toBe(4);

      const statValues = Object.values(spec.stats);
      expect(statValues).toHaveLength(10);
      for (const val of statValues) {
        expect(val).toBeGreaterThanOrEqual(2);
        expect(val).toBeLessThanOrEqual(8);
      }

      const expectedHp =
        10 + 5 * Math.ceil((spec.stats.body + spec.stats.will) / 2);
      expect(spec.derivedStats.hp.max).toBe(expectedHp);
      expect(spec.derivedStats.hp.value).toBe(expectedHp);
      expect(spec.derivedStats.humanity.max).toBe(spec.stats.emp * 10);
      expect(Object.keys(spec.skills).length).toBeGreaterThanOrEqual(15);
      expect(spec.lifepath).toBeTruthy();
      expect(spec.lifepath.culturalOrigin).toBeTruthy();
    }
  });

  it("produces deterministic output when given a seeded rng", () => {
    const first = buildCharacterSpec({
      role: "random",
      rng: createSeededRng(777),
    });
    const second = buildCharacterSpec({
      role: "random",
      rng: createSeededRng(777),
    });

    expect(first).toEqual(second);
  });

  it("sets Interface skill and Netrunner cyberware/programs for netrunner role", () => {
    const spec = buildCharacterSpec({
      role: "netrunner",
      actorType: "mook",
      roleRank: 6,
      extraPrograms: ["Shield", "Eraser"],
      rng: createSeededRng(12),
    });

    expect(spec.actorType).toBe("mook");
    expect(spec.skills.Interface).toBe(6);
    expect(spec.gear.cyberware).toContain("Neural Link");
    expect(spec.gear.cyberware).toContain("Interface Plugs");
    expect(spec.gear.gear).toContain("Cyberdeck");
    expect(spec.gear.programs).toContain("Sword");
    expect(spec.gear.programs).toContain("Shield");
    expect(spec.gear.programs).toContain("Eraser");
  });

  it("calculates derived stats and clamps humanity loss at 0", () => {
    const oddStats = calculateDerivedStats({ body: 5, will: 6, emp: 4 }, 15);
    expect(oddStats.hp.max).toBe(40); // 10 + 5 * ceil(11/2) = 10 + 30
    expect(oddStats.seriouslyWounded).toBe(20);
    expect(oddStats.humanity.max).toBe(40);
    expect(oddStats.humanity.value).toBe(25);

    const clamped = calculateDerivedStats({ body: 4, will: 4, emp: 3 }, 99);
    expect(clamped.hp.max).toBe(30);
    expect(clamped.humanity.value).toBe(0);
  });

  it("omits lifepath and gear when disabled", () => {
    const spec = buildCharacterSpec({
      role: "solo",
      name: "  Chrome Wolf  ",
      includeLifepath: false,
      includeGear: false,
      rng: createSeededRng(5),
    });

    expect(spec.name).toBe("Chrome Wolf");
    expect(spec.lifepath).toBeNull();
    expect(spec.gear.weapons).toEqual([]);
    expect(spec.gear.cyberware).toEqual([]);
    expect(spec.gear.programs).toEqual([]);
  });

  it("generates handles, stats, and lifepath helpers independently", () => {
    const rng = createSeededRng(99);
    expect(generateHandle("tech", rng)).toMatch(/^\w+ \w+$/);
    const stats = rollStatsForRole("fixer", rng);
    expect(stats.cool).toBeGreaterThanOrEqual(7);
    const lifepath = generateLifepath(rng);
    expect(lifepath.lifeGoals).toBeTruthy();
  });

  it("supports 2070s (CEMK) era with free Neuroport and 2070s Lifepath", () => {
    const spec = buildCharacterSpec({
      role: "netrunner",
      era: "2070s",
      rng: createSeededRng(42),
    });

    expect(spec.era).toBe("2070s");
    expect(spec.gear.cyberware).toContain("Neuroport (Character Generation)");
    expect(spec.gear.cyberware).not.toContain("Neural Link");
    expect(spec.gear.cyberware).not.toContain("Interface Plugs");
    expect([
      "Entropism",
      "Kitsch",
      "Neo-Militarism",
      "Neo-Kitsch",
      "Nomad Leathers",
      "High Fashion",
    ]).toContain(spec.lifepath.clothingStyle);
  });
});

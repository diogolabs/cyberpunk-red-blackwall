import { afterEach, describe, expect, it } from "vitest";
import FoundryCompat from "../../src/modules/utils/foundry-compat.js";

describe("FoundryCompat (Foundry v13 & v14)", () => {
  const originalRelease = globalThis.game.release;
  const originalConfig = globalThis.CONFIG;

  afterEach(() => {
    globalThis.game.release = originalRelease;
    globalThis.CONFIG = originalConfig;
  });

  it("defaults to generation 13 when game.release is absent", () => {
    delete globalThis.game.release;
    expect(FoundryCompat.getGeneration()).toBe(13);
    expect(FoundryCompat.isV14()).toBe(false);
  });

  it("detects Foundry v14 when game.release.generation >= 14", () => {
    globalThis.game.release = { generation: 14 };
    expect(FoundryCompat.getGeneration()).toBe(14);
    expect(FoundryCompat.isV14()).toBe(true);
  });

  it("reads and targets v13 ActiveEffect#changes", () => {
    globalThis.game.release = { generation: 13 };
    const effect = {
      changes: [{ key: "bonuses.handgun", mode: 2, value: "2" }],
      system: { isSuppressed: false },
    };

    expect(FoundryCompat.getEffectChanges(effect)).toEqual(effect.changes);
    expect(FoundryCompat.getEffectChangesPath(effect)).toBe("changes");
    expect(FoundryCompat.buildEffectChangesUpdate(effect, [])).toEqual({
      changes: [],
    });
  });

  it("reads and targets v14 ActiveEffect#system.changes", () => {
    globalThis.game.release = { generation: 14 };
    const effect = {
      system: {
        changes: [{ key: "bonuses.handgun", mode: 2, value: "2" }],
      },
    };

    expect(FoundryCompat.getEffectChanges(effect)).toEqual(
      effect.system.changes,
    );
    expect(FoundryCompat.getEffectChangesPath(effect)).toBe("system.changes");
    expect(FoundryCompat.buildEffectChangesUpdate(effect, [])).toEqual({
      "system.changes": [],
    });
  });

  it("clones changes safely from Document#toObject()", () => {
    const original = [{ key: "bonuses.athletics", mode: 2, value: "1" }];
    const effect = {
      toObject: () => ({ system: { changes: original } }),
    };
    const cloned = FoundryCompat.cloneEffectChanges(effect);
    expect(cloned).toEqual(original);
    expect(cloned[0]).not.toBe(original[0]);
  });

  it("handles suppression safely even when effect.system is frozen (v14 DataModel)", () => {
    const frozenSystem = Object.freeze({ changes: [] });
    const effect = { system: frozenSystem };

    expect(FoundryCompat.isEffectSuppressed(effect)).toBe(false);
    FoundryCompat.setEffectSuppressed(effect, true);
    expect(FoundryCompat.isEffectSuppressed(effect)).toBe(true);
    FoundryCompat.setEffectSuppressed(effect, false);
    expect(FoundryCompat.isEffectSuppressed(effect)).toBe(false);
  });

  it("disables legacyTransferral on v13 but leaves v14 untouched", () => {
    globalThis.CONFIG = { ActiveEffect: { legacyTransferral: true } };
    globalThis.game.release = { generation: 13 };
    FoundryCompat.disableLegacyEffectTransferral();
    expect(globalThis.CONFIG.ActiveEffect.legacyTransferral).toBe(false);

    globalThis.CONFIG = { ActiveEffect: {} };
    globalThis.game.release = { generation: 14 };
    FoundryCompat.disableLegacyEffectTransferral();
    expect("legacyTransferral" in globalThis.CONFIG.ActiveEffect).toBe(false);
  });
});

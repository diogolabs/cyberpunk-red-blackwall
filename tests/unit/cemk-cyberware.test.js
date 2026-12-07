import { describe, expect, it } from "vitest";
import {
  buildBerserkEffectData,
  computeExperimentalSandevistanEffects,
  computeImmunoblockersRestore,
  getExDiskSummary,
  getQuickhackRangeMeters,
  getSelfIceSecurity,
  hasNeuroport,
  hasNeuroportCyberdeckPort,
  validateCyberware2070sInstall,
} from "../../src/modules/item/cemk-cyberware.js";

function makeActor(cyberware = []) {
  return {
    itemTypes: { cyberware },
  };
}

describe("CEMK 2070s cyberware & Immunoblockers mechanics", () => {
  it("detects Neuroport, Neuroport Cyberdeck Port, and Ex-Disks", () => {
    const empty = makeActor([]);
    expect(hasNeuroport(empty)).toBe(false);
    expect(hasNeuroportCyberdeckPort(empty)).toBe(false);
    expect(getExDiskSummary(empty)).toEqual({
      count: 0,
      bonusDirectNetActions: 0,
    });
    expect(getQuickhackRangeMeters(empty)).toBe(6);
    expect(getQuickhackRangeMeters(empty, { hasRangeUpgrade: true })).toBe(8);
    expect(getQuickhackRangeMeters(empty, { directConnection: true })).toBe(2);

    const wired = makeActor([
      {
        name: "Neuroport (Character Generation)",
        system: { isInstalled: true, cemkArchetype: "neuroport" },
      },
      {
        name: "Neuroport Cyberdeck Port",
        system: { isInstalled: true, cemkArchetype: "neuroportDeckPort" },
      },
      {
        name: "Ex-Disk",
        system: { isInstalled: true, cemkArchetype: "exDisk" },
      },
      {
        name: "Ex-Disk",
        system: { isInstalled: true, cemkArchetype: "exDisk" },
      },
    ]);
    expect(hasNeuroport(wired)).toBe(true);
    expect(hasNeuroportCyberdeckPort(wired)).toBe(true);
    expect(getExDiskSummary(wired)).toEqual({
      count: 2,
      bonusDirectNetActions: 1,
    });
    expect(getQuickhackRangeMeters(wired)).toBe(50);
  });

  it("computes Self-ICE Passwall count and Breach DV (1->6, 2->8, 3->10, capped at 3)", () => {
    expect(getSelfIceSecurity(makeActor([]))).toEqual({
      count: 0,
      passwalls: 0,
      passwallDv: 0,
    });
    const one = {
      name: "Self-ICE",
      system: { isInstalled: true, cemkArchetype: "selfIce" },
    };
    expect(getSelfIceSecurity(makeActor([one]))).toEqual({
      count: 1,
      passwalls: 1,
      passwallDv: 6,
    });
    expect(getSelfIceSecurity(makeActor([one, one]))).toEqual({
      count: 2,
      passwalls: 2,
      passwallDv: 8,
    });
    expect(getSelfIceSecurity(makeActor([one, one, one, one]))).toEqual({
      count: 3,
      passwalls: 3,
      passwallDv: 10,
    });
  });

  it("enforces Self-ICE max 3, Cyberdeck Port & Ex-Disk prerequisites, and 2070s Neuroport warning", () => {
    const selfIce = {
      name: "Self-ICE",
      system: {
        cemkArchetype: "selfIce",
        isInstalled: true,
        humanityLoss: { static: 3 },
      },
    };
    const deckPort = {
      name: "Neuroport Cyberdeck Port",
      system: {
        cemkArchetype: "neuroportDeckPort",
        isInstalled: true,
        humanityLoss: { static: 3 },
      },
    };
    const exDisk = {
      name: "Ex-Disk",
      system: { cemkArchetype: "exDisk", humanityLoss: { static: 3 } },
    };
    const neuroport = {
      name: "Neuroport",
      system: {
        cemkArchetype: "neuroport",
        isInstalled: true,
        humanityLoss: { static: 0 },
      },
    };

    expect(
      validateCyberware2070sInstall(
        makeActor([selfIce, selfIce, selfIce]),
        selfIce,
      ).ok,
    ).toBe(false);
    expect(validateCyberware2070sInstall(makeActor([]), deckPort).ok).toBe(
      false,
    );
    expect(
      validateCyberware2070sInstall(makeActor([neuroport]), deckPort).ok,
    ).toBe(true);
    expect(
      validateCyberware2070sInstall(makeActor([neuroport, deckPort]), deckPort)
        .ok,
    ).toBe(false);
    expect(
      validateCyberware2070sInstall(makeActor([neuroport]), exDisk).ok,
    ).toBe(false);
    expect(
      validateCyberware2070sInstall(makeActor([neuroport, deckPort]), exDisk)
        .ok,
    ).toBe(true);

    const mantis = {
      name: "Mantis Blade",
      system: { cemkArchetype: "mantisBlade", humanityLoss: { static: 14 } },
    };
    const warnResult = validateCyberware2070sInstall(makeActor([]), mantis, {
      enforceNeuroport: true,
    });
    expect(warnResult.ok).toBe(true);
    expect(warnResult.warnOnly).toBe(true);
  });

  it("computes David's Experimental Sandevistan HL and negative-Humanity direct HP damage", () => {
    expect(computeExperimentalSandevistanEffects(20, 7)).toEqual({
      newHumanity: 13,
      directHpDamage: 0,
      triggersExtremeCyberpsychosis: false,
    });
    expect(computeExperimentalSandevistanEffects(3, 8)).toEqual({
      newHumanity: -5,
      directHpDamage: 0,
      triggersExtremeCyberpsychosis: true,
    });
    // Already negative Humanity -> takes HP damage equal to HL rolled!
    expect(computeExperimentalSandevistanEffects(-4, 9)).toEqual({
      newHumanity: -13,
      directHpDamage: 9,
      triggersExtremeCyberpsychosis: true,
    });
  });

  it("caps Immunoblockers restoration at Max Humanity and builds Berserk ActiveEffect", () => {
    expect(computeImmunoblockersRestore(20, 40, 9)).toEqual({
      newHumanity: 29,
      actualGain: 9,
    });
    expect(computeImmunoblockersRestore(36, 40, 10)).toEqual({
      newHumanity: 40,
      actualGain: 4,
    });

    const effect = buildBerserkEffectData("Actor.1.Item.2");
    const changes = effect.system?.changes ?? effect.changes;
    expect(effect.duration.rounds).toBe(20);
    expect(changes.map((c) => c.key)).toEqual([
      "bonuses.hasPainSuppression",
      "bonuses.ignoreMortallyWoundedPenalty",
    ]);
  });
});

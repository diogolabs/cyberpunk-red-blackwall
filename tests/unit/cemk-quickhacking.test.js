import { describe, expect, it } from "vitest";
import {
  QUICKHACK_CATALOG,
  QUICKHACKS_BY_ID,
} from "../../src/modules/quickhacking/data/quickhacks-data.js";
import {
  beatsDv,
  buildNeuroportArchitecture,
  buildQuickhackEffectData,
  evaluateJackIn,
  evaluateQuickhackAttempt,
  getAvailableQuickhacks,
  getEligibleCyberwareForQuickhack,
  getInterfaceRank,
  needsBaseFirewallCheck,
} from "../../src/modules/quickhacking/cpr-quickhacking.js";

function makeActor({
  interfaceRank = 0,
  cyberware = [],
  cyberdecks = [],
} = {}) {
  const roles =
    interfaceRank > 0
      ? [{ system: { mainRoleAbility: "Interface", rank: interfaceRank } }]
      : [];
  return {
    id: "actor-1",
    name: "Test Actor",
    itemTypes: {
      role: roles,
      cyberware,
      cyberdeck: cyberdecks,
    },
  };
}

function makeNeuroport() {
  return {
    name: "Neuroport",
    system: {
      isInstalled: true,
      isFoundational: true,
      cemkArchetype: "neuroport",
      type: "neuralWare",
      core: false,
    },
  };
}

function makeSelfIce(n = 1) {
  return Array.from({ length: n }, (_, i) => ({
    name: `Self-ICE #${i + 1}`,
    system: {
      isInstalled: true,
      cemkArchetype: "selfIce",
      type: "neuralWare",
      core: false,
    },
  }));
}

describe("CEMK Quickhack Catalog & Meat-target Combat Damage", () => {
  it("contains all 11 CEMK quickhacks with correct DVs and tiers", () => {
    expect(QUICKHACK_CATALOG).toHaveLength(11);
    expect(QUICKHACKS_BY_ID.impairMovement.dv).toBe(6);
    expect(QUICKHACKS_BY_ID.sonicShock.dv).toBe(6);
    expect(QUICKHACKS_BY_ID.overheat.dv).toBe(8);
    expect(QUICKHACKS_BY_ID.shortCircuit.dv).toBe(8);
    expect(QUICKHACKS_BY_ID.cyberwareMalfunction.dv).toBe(10);
    expect(QUICKHACKS_BY_ID.lure.dv).toBe(10);
    expect(QUICKHACKS_BY_ID.slow.dv).toBe(10);
    expect(QUICKHACKS_BY_ID.synapseBurnout.dv).toBe(10);
    expect(QUICKHACKS_BY_ID.puppet.dv).toBe(12);
    expect(QUICKHACKS_BY_ID.shardEjection.dv).toBe(12);
    expect(QUICKHACKS_BY_ID.systemReset.dv).toBe(12);
  });

  it("flags Synapse Burnout (3d6) and Overheat (4 direct HP/turn) for Meat damage", () => {
    expect(QUICKHACKS_BY_ID.synapseBurnout.dealsMeatDamage).toBe(true);
    expect(QUICKHACKS_BY_ID.synapseBurnout.damageFormula).toBe("3d6");
    expect(QUICKHACKS_BY_ID.overheat.dealsMeatDamage).toBe(true);
    expect(QUICKHACKS_BY_ID.overheat.damageFormula).toBe("4");
    expect(QUICKHACKS_BY_ID.overheat.ongoingDamage).toBe(4);
    expect(QUICKHACKS_BY_ID.lure.dealsMeatDamage).toBe(false);
  });

  it("unlocks tiers progressively by Interface rank (1, 2, 3, 4)", () => {
    expect(getAvailableQuickhacks(1).filter((q) => q.unlocked).length).toBe(2);
    expect(getAvailableQuickhacks(2).filter((q) => q.unlocked).length).toBe(4);
    expect(getAvailableQuickhacks(3).filter((q) => q.unlocked).length).toBe(8);
    expect(getAvailableQuickhacks(4).filter((q) => q.unlocked).length).toBe(11);
  });
});

describe("CEMK Quickhacking Rules Engine", () => {
  it("extracts Interface rank and evaluates built-in Neuroport firewall check", () => {
    expect(getInterfaceRank(makeActor({ interfaceRank: 4 }))).toBe(4);
    expect(getInterfaceRank(makeActor())).toBe(0);
    expect(needsBaseFirewallCheck(1)).toBe(true);
    expect(needsBaseFirewallCheck(2)).toBe(true);
    expect(needsBaseFirewallCheck(3)).toBe(false);
    expect(needsBaseFirewallCheck(4)).toBe(false);
  });

  it("uses beat-not-meet semantics for DV checks", () => {
    expect(beatsDv(10, 10)).toBe(false);
    expect(beatsDv(11, 10)).toBe(true);
    expect(beatsDv(9, 10)).toBe(false);
  });

  it("builds Neuroport NET Architecture with Self-ICE Passwalls and Holophone Control Node", () => {
    const noPort = buildNeuroportArchitecture(makeActor());
    expect(noPort.hasNeuroport).toBe(false);
    expect(noPort.floors).toEqual([]);

    const hardened = buildNeuroportArchitecture(
      makeActor({ cyberware: [makeNeuroport(), ...makeSelfIce(2)] }),
    );
    expect(hardened.hasNeuroport).toBe(true);
    expect(hardened.selfIceCount).toBe(2);
    expect(hardened.passwallDv).toBe(8);
    expect(hardened.floors).toHaveLength(3);
    expect(hardened.floors[0].type).toBe("passwall");
    expect(hardened.floors[1].type).toBe("passwall");
    expect(hardened.floors[2].type).toBe("controlNode");
    expect(hardened.floors[2].dv).toBe(10);
  });

  it("evaluates Jack In constraints (Interface, Neuroport, range, Direct Connection)", () => {
    const target = makeActor({
      cyberware: [makeNeuroport(), ...makeSelfIce(2)],
    });

    expect(evaluateJackIn({ netrunnerRank: 0, targetActor: target }).ok).toBe(
      false,
    );
    expect(
      evaluateJackIn({ netrunnerRank: 4, targetActor: makeActor() }).ok,
    ).toBe(false);
    expect(
      evaluateJackIn({
        netrunnerRank: 4,
        targetActor: target,
        distanceMeters: 60,
        maxRangeMeters: 50,
      }).ok,
    ).toBe(false);

    const remote = evaluateJackIn({
      netrunnerRank: 2,
      targetActor: target,
      directConnection: false,
    });
    expect(remote.ok).toBe(true);
    expect(remote.requiresFirewallCheck).toBe(true);
    expect(remote.passwallsToBreach).toBe(2);
    expect(remote.passwallDv).toBe(8);

    const direct = evaluateJackIn({
      netrunnerRank: 4,
      targetActor: target,
      directConnection: true,
    });
    expect(direct.ok).toBe(true);
    expect(direct.requiresFirewallCheck).toBe(false);
    expect(direct.passwallsToBreach).toBe(0);
  });

  it("enforces Quickhack rank, Passwalls, 1/turn cap, and Lure unaware constraint", () => {
    expect(
      evaluateQuickhackAttempt({
        netrunnerRank: 2,
        quickhackId: "synapseBurnout",
      }).reasonKey,
    ).toBe("CPR.quickhacking.error.insufficientInterface");

    expect(
      evaluateQuickhackAttempt({
        netrunnerRank: 4,
        quickhackId: "synapseBurnout",
        passwallsRemaining: 1,
      }).reasonKey,
    ).toBe("CPR.quickhacking.error.passwallsUnbreached");

    expect(
      evaluateQuickhackAttempt({
        netrunnerRank: 4,
        quickhackId: "synapseBurnout",
        alreadyAttemptedThisTurn: true,
      }).reasonKey,
    ).toBe("CPR.quickhacking.error.oncePerTargetPerTurn");

    expect(
      evaluateQuickhackAttempt({
        netrunnerRank: 4,
        quickhackId: "lure",
        targetAware: true,
      }).reasonKey,
    ).toBe("CPR.quickhacking.error.lureRequiresUnaware");

    expect(
      evaluateQuickhackAttempt({
        netrunnerRank: 4,
        quickhackId: "synapseBurnout",
        passwallsRemaining: 0,
      }).ok,
    ).toBe(true);
  });

  it("filters eligible cyberware for Short Circuit vs Cyberware Malfunction", () => {
    const target = makeActor({
      cyberware: [
        makeNeuroport(),
        {
          name: "Cyberarm",
          system: {
            isInstalled: true,
            isFoundational: true,
            type: "cyberArm",
            core: false,
          },
        },
        {
          name: "Wolvers",
          system: {
            isInstalled: true,
            isFoundational: false,
            type: "cyberArm",
            core: false,
          },
        },
      ],
    });

    const shortCircuitTargets = getEligibleCyberwareForQuickhack(
      target,
      "shortCircuit",
    );
    expect(shortCircuitTargets.map((c) => c.name)).toEqual(["Wolvers"]);

    const malfunctionTargets = getEligibleCyberwareForQuickhack(
      target,
      "cyberwareMalfunction",
    );
    expect(malfunctionTargets.map((c) => c.name)).toEqual([
      "Cyberarm",
      "Wolvers",
    ]);
  });

  it("builds valid ActiveEffect payloads for Overheat, Slow, and Impair Movement", () => {
    const slow = buildQuickhackEffectData("slow", { moveReduction: 4 });
    expect(slow.name).toContain("-4 MOVE");
    expect(slow.changes[0].value).toBe("-4");

    const overheat = buildQuickhackEffectData("overheat");
    expect(overheat.flags["cyberpunk-red-blackwall"].ongoingMeatDamage).toBe(4);

    const impair = buildQuickhackEffectData("impairMovement");
    expect(impair.changes[0].value).toBe("-1");
  });
});
